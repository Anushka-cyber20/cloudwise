import { SYSTEM_PARAMETERS, ABES_RATE_CARD } from "../config/cloudConfig.js";
import { calculateRequiredInstances } from "./costEngine.js";

export function simulateElasticity(trafficCurve, targetType = "paas") {
  const unitSpec = targetType === "paas"
    ? { id: "paas", name: ABES_RATE_CARD.PAAS.name, capacityRps: ABES_RATE_CARD.PAAS.capacityRps, hourlyRate: ABES_RATE_CARD.PAAS.hourlyRate }
    : ABES_RATE_CARD.IAAS_VMS[targetType] || ABES_RATE_CARD.IAAS_VMS.medium;

  const peakRps = Math.max(...trafficCurve, 0);
  const fixedPeakInstances = calculateRequiredInstances(peakRps, unitSpec.capacityRps);
  let availableInstances = calculateRequiredInstances(trafficCurve[0] || 0, unitSpec.capacityRps);

  const hourlyResults = [];
  let totalElasticCost = 0, totalFixedCost = 0, slaBreachHours = 0, totalRequiredInstanceHours = 0, totalFixedInstanceHours = 0;

  for (let hour = 0; hour < 24; hour++) {
    const incomingRps = trafficCurve[hour] || 0;
    const requiredInstances = calculateRequiredInstances(incomingRps, unitSpec.capacityRps);
    if (requiredInstances < availableInstances) {
      availableInstances = Math.max(SYSTEM_PARAMETERS.MINIMUM_INSTANCES, requiredInstances);
    }
    const servedCapacity = availableInstances * unitSpec.capacityRps;
    const unservedRequests = Math.max(0, incomingRps - servedCapacity);
    const slaBreach = unservedRequests > 0;
    if (slaBreach) slaBreachHours += 1;

    const hourlyElasticCost = availableInstances * unitSpec.hourlyRate;
    const hourlyFixedCost = fixedPeakInstances * unitSpec.hourlyRate;
    totalElasticCost += hourlyElasticCost;
    totalFixedCost += hourlyFixedCost;
    totalRequiredInstanceHours += requiredInstances;
    totalFixedInstanceHours += fixedPeakInstances;

    hourlyResults.push({
      hour, label: `${String(hour).padStart(2, "0")}:00`, incomingRps, requiredInstances, availableInstances, fixedPeakInstances,
      servedCapacity, unservedRequests, slaStatus: slaBreach ? "BREACH" : "OK", slaBreach, hourlyCost: hourlyElasticCost,
    });

    if (requiredInstances > availableInstances) availableInstances = requiredInstances;
  }

  const dailySavings = totalFixedCost - totalElasticCost;
  const overProvisioningWastePct = totalFixedInstanceHours > 0
    ? Number((((totalFixedInstanceHours - totalRequiredInstanceHours) / totalFixedInstanceHours) * 100).toFixed(1))
    : 0;

  return {
    unitSpec, fixedPeakInstances, hourlyResults,
    dailyElasticCost: totalElasticCost, dailyFixedCost: totalFixedCost,
    monthlyElasticCost: totalElasticCost * SYSTEM_PARAMETERS.DAYS_PER_MONTH,
    monthlyFixedCost: totalFixedCost * SYSTEM_PARAMETERS.DAYS_PER_MONTH,
    dailySavings, monthlySavings: dailySavings * SYSTEM_PARAMETERS.DAYS_PER_MONTH,
    slaBreachHours, overProvisioningWastePct,
  };
}
