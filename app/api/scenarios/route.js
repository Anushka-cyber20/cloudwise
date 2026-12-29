import { NextResponse } from "next/server";
import { prisma } from "../../../lib/prisma.js";
import { validateWorkload } from "../../../lib/validation.js";
import { recommendCloudModels } from "../../../lib/recommendationEngine.js";
import { calculateMonthlyCosts } from "../../../lib/costEngine.js";
import { simulateElasticity } from "../../../lib/elasticityEngine.js";

export async function GET() {
  try {
    const scenarios = await prisma.scenario.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ scenarios });
  } catch (error) {
    return NextResponse.json({ error: "Database connection failed", message: error.message }, { status: 503 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const validation = validateWorkload(body);
    if (!validation.valid) return NextResponse.json({ error: "Invalid scenario workload", details: validation.errors }, { status: 400 });
    const workload = validation.data;
    const recommendation = recommendCloudModels(workload);
    const costBreakdown = calculateMonthlyCosts(workload);
    const elasticity = simulateElasticity(workload.trafficCurve, body.elasticityTarget || (recommendation.serviceModel === "IaaS" ? costBreakdown.selectedIaasVm.id : "paas"));
    const scenario = await prisma.scenario.create({
      data: { name: workload.name, workloadInputs: workload, trafficCurve: workload.trafficCurve, recommendation, costBreakdown, elasticity },
    });
    return NextResponse.json({ scenario }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to save scenario", message: error.message }, { status: 500 });
  }
}
