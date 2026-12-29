import { NextResponse } from "next/server";
import { validateWorkload } from "../../../lib/validation.js";
import { recommendCloudModels } from "../../../lib/recommendationEngine.js";
import { calculateMonthlyCosts, calculateBreakEvenAnalysis, calculateMixedPlan } from "../../../lib/costEngine.js";
import { simulateElasticity } from "../../../lib/elasticityEngine.js";

export async function POST(request) {
  try {
    const body = await request.json();
    const validation = validateWorkload(body);
    if (!validation.valid) {
      return NextResponse.json({ error: "Invalid workload input", details: validation.errors }, { status: 400 });
    }
    const workload = validation.data;
    const recommendation = recommendCloudModels(workload);
    const costBreakdown = calculateMonthlyCosts(workload);
    const elasticityTarget = body.elasticityTarget || (recommendation.serviceModel === "IaaS" ? costBreakdown.selectedIaasVm.id : "paas");
    const elasticity = simulateElasticity(workload.trafficCurve, elasticityTarget);
    const breakEven = calculateBreakEvenAnalysis(workload, costBreakdown);
    const mixedPlan = calculateMixedPlan(workload, costBreakdown.selectedIaasVm.id);

    return NextResponse.json({
      workload, recommendation, costBreakdown, elasticity, breakEven, mixedPlan,
      savings: { monthlyCostSavings: costBreakdown.monthlySavings, elasticityMonthlySavings: elasticity.monthlySavings },
      slaBreachHours: elasticity.slaBreachHours,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to process workload estimation", message: error.message }, { status: 500 });
  }
}
