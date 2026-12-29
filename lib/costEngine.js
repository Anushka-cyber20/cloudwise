import { SYSTEM_PARAMETERS, ABES_RATE_CARD } from "../config/cloudConfig.js";

export function calculateRequiredInstances(rps, capacityRps) {
  if (capacityRps === Infinity) return 1;
  const effectiveCapacity = capacityRps * SYSTEM_PARAMETERS.TARGET_UTILISATION;
  return Math.max(SYSTEM_PARAMETERS.MINIMUM_INSTANCES, Math.ceil(rps / effectiveCapacity));
}

export function selectOptimalIaasVm(peakRps) {
  const candidates = Object.values(ABES_RATE_CARD.IAAS_VMS).map((vm) => {
    const instances = calculateRequiredInstances(peakRps, vm.capacityRps);
    const hourlyTotal = instances * vm.hourlyRate;
    return { ...vm, instances, hourlyTotal, monthlyCompute: hourlyTotal * SYSTEM_PARAMETERS.BILLING_HOURS_MONTH };
  });
  candidates.sort((a, b) => a.monthlyCompute - b.monthlyCompute);
  return { best: candidates[0], allOptions: candidates };
}

export function calculateMonthlyCosts(workload) {
  const peakRps = Math.max(...workload.trafficCurve, 0);
  const storageCost = workload.storageGb * ABES_RATE_CARD.STORAGE.ratePerGbMonth;
  const transferCost = workload.dataOutGb * ABES_RATE_CARD.DATA_TRANSFER.ratePerGbOut;

  const iaasSelection = selectOptimalIaasVm(peakRps);
  const bestVm = iaasSelection.best;
  const onDemandIaasCompute = bestVm.monthlyCompute;
  const reservedIaasCompute = onDemandIaasCompute * ABES_RATE_CARD.RESERVED_IAAS.effectiveMultiplier;

  const paasInstances = calculateRequiredInstances(peakRps, ABES_RATE_CARD.PAAS.capacityRps);
  const paasCompute = paasInstances * ABES_RATE_CARD.PAAS.hourlyRate * SYSTEM_PARAMETERS.BILLING_HOURS_MONTH;
  const saasCompute = workload.users * ABES_RATE_CARD.SAAS.monthlyPerUser;
  const onPremCompute = ABES_RATE_CARD.ON_PREMISE.oneTimeCost / ABES_RATE_CARD.ON_PREMISE.amortizationMonths + ABES_RATE_CARD.ON_PREMISE.monthlyUpkeep;

  const options = [
    { id: "on-demand-iaas", name: "On-demand IaaS", details: `${bestVm.instances}x ${bestVm.name} (₹${bestVm.hourlyRate}/hr)`, compute: Math.round(onDemandIaasCompute), storage: Math.round(storageCost), transfer: Math.round(transferCost), total: Math.round(onDemandIaasCompute + storageCost + transferCost), instances: bestVm.instances, vmSize: bestVm.id },
    { id: "reserved-iaas", name: "Reserved IaaS", details: `${bestVm.instances}x ${bestVm.name} (40% off, 720h)`, compute: Math.round(reservedIaasCompute), storage: Math.round(storageCost), transfer: Math.round(transferCost), total: Math.round(reservedIaasCompute + storageCost + transferCost), instances: bestVm.instances, vmSize: bestVm.id },
    { id: "paas", name: "PaaS", details: `${paasInstances}x PaaS Instance (₹${ABES_RATE_CARD.PAAS.hourlyRate}/hr)`, compute: Math.round(paasCompute), storage: Math.round(storageCost), transfer: Math.round(transferCost), total: Math.round(paasCompute + storageCost + transferCost), instances: paasInstances },
    { id: "saas", name: "SaaS", details: `${workload.users} users × ₹${ABES_RATE_CARD.SAAS.monthlyPerUser}/mo`, compute: Math.round(saasCompute), storage: Math.round(storageCost), transfer: Math.round(transferCost), total: Math.round(saasCompute + storageCost + transferCost), instances: 1 },
    { id: "on-premise", name: "On-premise", details: "₹2,40,000 / 36 mo + ₹3,000 upkeep", compute: Math.round(onPremCompute), storage: Math.round(storageCost), transfer: Math.round(transferCost), total: Math.round(onPremCompute + storageCost + transferCost), instances: 1 },
  ];

  const sorted = [...options].sort((a, b) => a.total - b.total);
  const cheapest = sorted[0];
  const mostExpensive = sorted[sorted.length - 1];
  const monthlySavings = mostExpensive.total - cheapest.total;
  const percentageDifference = mostExpensive.total > 0 ? Number(((monthlySavings / mostExpensive.total) * 100).toFixed(1)) : 0;

  return { peakRps, storageCost: Math.round(storageCost), transferCost: Math.round(transferCost), iaasVmComparison: iaasSelection.allOptions, selectedIaasVm: bestVm, options, cheapest, mostExpensive, monthlySavings, percentageDifference };
}

export function calculateBreakEvenAnalysis(workload, costBreakdown) {
  const bestCloud = [...costBreakdown.options.filter((o) => o.id !== "on-premise")].sort((a, b) => a.total - b.total)[0];
  const onPremInitial = ABES_RATE_CARD.ON_PREMISE.oneTimeCost;
  const onPremMonthlyRecurring = ABES_RATE_CARD.ON_PREMISE.monthlyUpkeep + costBreakdown.storageCost + costBreakdown.transferCost;
  const months = [];
  let breakEvenMonth = null;
  for (let m = 0; m <= ABES_RATE_CARD.ON_PREMISE.amortizationMonths; m++) {
    const onPremCumulative = onPremInitial + onPremMonthlyRecurring * m;
    const cloudCumulative = bestCloud.total * m;
    if (breakEvenMonth === null && m > 0 && onPremCumulative <= cloudCumulative) breakEvenMonth = m;
    months.push({ month: m, onPremCumulative: Math.round(onPremCumulative), cloudCumulative: Math.round(cloudCumulative) });
  }
  return { bestCloudOption: bestCloud.name, bestCloudMonthly: bestCloud.total, onPremInitial, onPremMonthlyRecurring: Math.round(onPremMonthlyRecurring), breakEvenMonth, months };
}

export function calculateMixedPlan(workload, vmSizeId = null) {
  const peakRps = Math.max(...workload.trafficCurve, 0);
  const vm = vmSizeId ? ABES_RATE_CARD.IAAS_VMS[vmSizeId] : selectOptimalIaasVm(peakRps).best;
  const maxInstances = calculateRequiredInstances(peakRps, vm.capacityRps);
  const hourlyNeeded = workload.trafficCurve.map((rps) => calculateRequiredInstances(rps, vm.capacityRps));
  let bestPlan = null;
  for (let reservedCount = 0; reservedCount <= maxInstances; reservedCount++) {
    const reservedMonthly = reservedCount * vm.hourlyRate * ABES_RATE_CARD.RESERVED_IAAS.effectiveMultiplier * SYSTEM_PARAMETERS.BILLING_HOURS_MONTH;
    let dailyOnDemandCost = 0;
    for (const needed of hourlyNeeded) dailyOnDemandCost += Math.max(0, needed - reservedCount) * vm.hourlyRate;
    const monthlyOnDemand = dailyOnDemandCost * SYSTEM_PARAMETERS.DAYS_PER_MONTH;
    const totalCompute = Math.round(reservedMonthly + monthlyOnDemand);
    if (!bestPlan || totalCompute < bestPlan.totalCompute) {
      bestPlan = { vmName: vm.name, reservedInstances: reservedCount, maxPeakInstances: maxInstances, reservedMonthly: Math.round(reservedMonthly), onDemandMonthly: Math.round(monthlyOnDemand), totalCompute };
    }
  }
  const pureOnDemandCompute = Math.round(maxInstances * vm.hourlyRate * SYSTEM_PARAMETERS.BILLING_HOURS_MONTH);
  const pureReservedCompute = Math.round(pureOnDemandCompute * ABES_RATE_CARD.RESERVED_IAAS.effectiveMultiplier);
  return { ...bestPlan, pureOnDemandCompute, pureReservedCompute, savingsVsPureOnDemand: pureOnDemandCompute - bestPlan.totalCompute, savingsVsPureReserved: pureReservedCompute - bestPlan.totalCompute };
}
