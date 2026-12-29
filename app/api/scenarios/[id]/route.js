import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma.js";
import { validateWorkload } from "../../../../lib/validation.js";
import { recommendCloudModels } from "../../../../lib/recommendationEngine.js";
import { calculateMonthlyCosts } from "../../../../lib/costEngine.js";
import { simulateElasticity } from "../../../../lib/elasticityEngine.js";

export async function GET(_req, { params }) {
  try {
    const { id } = await params;
    const scenario = await prisma.scenario.findUnique({ where: { id } });
    if (!scenario) return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
    return NextResponse.json({ scenario });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load scenario", message: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validation = validateWorkload(body);
    if (!validation.valid) return NextResponse.json({ error: "Invalid workload input", details: validation.errors }, { status: 400 });
    const workload = validation.data;
    const recommendation = recommendCloudModels(workload);
    const costBreakdown = calculateMonthlyCosts(workload);
    const elasticity = simulateElasticity(workload.trafficCurve, body.elasticityTarget || (recommendation.serviceModel === "IaaS" ? costBreakdown.selectedIaasVm.id : "paas"));
    const scenario = await prisma.scenario.update({
      where: { id },
      data: { name: workload.name, workloadInputs: workload, trafficCurve: workload.trafficCurve, recommendation, costBreakdown, elasticity },
    });
    return NextResponse.json({ scenario });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update scenario", message: error.message }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const { id } = await params;
    await prisma.scenario.delete({ where: { id } });
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete scenario", message: error.message }, { status: 500 });
  }
}
