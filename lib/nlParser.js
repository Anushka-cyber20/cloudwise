import { WORKLOAD_TEMPLATES } from "../config/cloudConfig.js";

export function parsePlainEnglishWorkload(text) {
  const lower = (text || "").toLowerCase();
  let workloadType = "Custom";
  if (lower.includes("erp") || lower.includes("college") || lower.includes("student")) workloadType = "College ERP";
  else if (lower.includes("food") || lower.includes("delivery")) workloadType = "Food Delivery";
  else if (lower.includes("shop") || lower.includes("ecommerce") || lower.includes("e-commerce")) workloadType = "E-commerce";
  else if (lower.includes("social") || lower.includes("chat")) workloadType = "Social Media";

  const template = WORKLOAD_TEMPLATES[workloadType] || WORKLOAD_TEMPLATES["College ERP"];
  const userMatch = lower.match(/(\d[\d,]*)\s*(users?|students?|customers?)/);
  const storageMatch = lower.match(/(\d[\d,]*)\s*gb\s*(of\s*)?(storage|disk|database)/);
  const transferMatch = lower.match(/(\d[\d,]*)\s*gb\s*(of\s*)?(transfer|bandwidth|egress|data out)/);

  return {
    name: `${workloadType} Workload`,
    users: userMatch ? parseInt(userMatch[1].replace(/,/g, ""), 10) : template.defaultUsers,
    workloadType,
    trafficCurve: [...template.trafficCurve],
    storageGb: storageMatch ? parseInt(storageMatch[1].replace(/,/g, ""), 10) : template.defaultStorageGb,
    dataOutGb: transferMatch ? parseInt(transferMatch[1].replace(/,/g, ""), 10) : template.defaultDataOutGb,
    needsOsControl: lower.includes("os control") || lower.includes("root access") || lower.includes("linux vm"),
    dataOnCampus: lower.includes("on campus") || lower.includes("on-campus") || lower.includes("campus only"),
    parserNote: "Parsed deterministically from your description (zero-cost local parser).",
  };
}
