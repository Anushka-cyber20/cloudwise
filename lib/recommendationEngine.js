export const SERVICE_MODEL_RULES = [
  { id: "SM-1", priority: 1, condition: "OS-level control is required (needsOsControl = true)", outcome: "IaaS", rationale: "Only IaaS provides full root/OS-level access." },
  { id: "SM-2", priority: 2, condition: "No OS control, <= 500 users and peak <= 50 req/s", outcome: "SaaS", rationale: "SaaS eliminates infrastructure management for smaller user bases." },
  { id: "SM-3", priority: 3, condition: "No OS control, custom app or variable traffic (> 50 req/s or > 500 users)", outcome: "PaaS", rationale: "PaaS deploys code without managing OS patches and auto-scales." },
];

export const DEPLOYMENT_MODEL_RULES = [
  { id: "DM-1", priority: 1, condition: "Data must stay on campus AND peak/avg ratio >= 2.5", outcome: "Hybrid Cloud", rationale: "Sensitive campus data stays on-prem while traffic bursts to Public Cloud." },
  { id: "DM-2", priority: 2, condition: "Data must stay on campus AND traffic is steady (peak/avg < 2.5)", outcome: "Private Cloud", rationale: "Dedicated on-campus Private Cloud keeps all data local." },
  { id: "DM-3", priority: 3, condition: "Data not on campus AND workload is 'College ERP'", outcome: "Community Cloud", rationale: "Partner institutions share a Community Cloud for academic ERP." },
  { id: "DM-4", priority: 4, condition: "All other workloads without on-campus residency", outcome: "Public Cloud", rationale: "Public Cloud offers instant elasticity and pay-as-you-go pricing." },
];

export function recommendCloudModels(workload) {
  const peakRps = Math.max(...workload.trafficCurve, 0);
  const avgRps = workload.trafficCurve.reduce((s, v) => s + v, 0) / (workload.trafficCurve.length || 1);
  const peakToAvgRatio = avgRps > 0 ? peakRps / avgRps : 1;

  let serviceModel = "PaaS", serviceRuleId = "SM-3", serviceReasons = [];
  if (workload.needsOsControl) {
    serviceModel = "IaaS"; serviceRuleId = "SM-1";
    serviceReasons.push("OS-level control is required, so you need direct access to virtual machines.");
  } else if (workload.users <= 500 && peakRps <= 50 && (workload.workloadType === "College ERP" || workload.workloadType === "Custom")) {
    serviceModel = "SaaS"; serviceRuleId = "SM-2";
    serviceReasons.push(`User count (${workload.users}) and peak traffic (${peakRps} req/s) fit turnkey SaaS.`);
  } else {
    serviceReasons.push(`No OS-level control is needed, and peak traffic (${peakRps} req/s) benefits from managed PaaS auto-scaling.`);
  }

  let deploymentModel = "Public Cloud", deploymentRuleId = "DM-4", deploymentReasons = [];
  if (workload.dataOnCampus) {
    if (peakToAvgRatio >= 2.5) {
      deploymentModel = "Hybrid Cloud"; deploymentRuleId = "DM-1";
      deploymentReasons.push(`Data must stay on campus with bursty traffic (${peakToAvgRatio.toFixed(2)}x peak/avg).`);
    } else {
      deploymentModel = "Private Cloud"; deploymentRuleId = "DM-2";
      deploymentReasons.push(`Data must stay on campus and traffic is steady (${peakToAvgRatio.toFixed(2)}x peak/avg).`);
    }
  } else if (workload.workloadType === "College ERP") {
    deploymentModel = "Community Cloud"; deploymentRuleId = "DM-3";
    deploymentReasons.push("College ERP workloads can share infrastructure across partner institutions.");
  } else {
    deploymentReasons.push("No on-campus data restriction exists, so Public Cloud provides maximum elasticity.");
  }

  return {
    serviceModel, serviceRuleId, serviceReasons,
    alternativeServiceModels: ["IaaS", "PaaS", "SaaS"].filter((m) => m !== serviceModel),
    deploymentModel, deploymentRuleId, deploymentReasons,
    alternativeDeploymentModels: ["Public Cloud", "Private Cloud", "Hybrid Cloud", "Community Cloud"].filter((m) => m !== deploymentModel),
    metricsUsed: {
      peakRps, avgRps: Number(avgRps.toFixed(2)), peakToAvgRatio: Number(peakToAvgRatio.toFixed(2)),
      users: workload.users, needsOsControl: workload.needsOsControl, dataOnCampus: workload.dataOnCampus, workloadType: workload.workloadType,
    },
  };
}
