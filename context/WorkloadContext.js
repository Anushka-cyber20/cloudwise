"use client";

import { createContext, useContext, useState, useMemo } from "react";
import { WORKLOAD_TEMPLATES } from "../config/cloudConfig.js";
import { recommendCloudModels } from "../lib/recommendationEngine.js";
import { calculateMonthlyCosts, calculateBreakEvenAnalysis, calculateMixedPlan } from "../lib/costEngine.js";
import { simulateElasticity } from "../lib/elasticityEngine.js";

const DEFAULT_TEMPLATE = WORKLOAD_TEMPLATES["College ERP"];
const INITIAL_WORKLOAD = {
  name: "ABES College ERP",
  users: DEFAULT_TEMPLATE.defaultUsers,
  workloadType: "College ERP",
  trafficCurve: [...DEFAULT_TEMPLATE.trafficCurve],
  storageGb: DEFAULT_TEMPLATE.defaultStorageGb,
  dataOutGb: DEFAULT_TEMPLATE.defaultDataOutGb,
  needsOsControl: DEFAULT_TEMPLATE.needsOsControl,
  dataOnCampus: DEFAULT_TEMPLATE.dataOnCampus,
};

const WorkloadContext = createContext(null);

export function WorkloadProvider({ children }) {
  const [workload, setWorkload] = useState(INITIAL_WORKLOAD);
  const [elasticityTarget, setElasticityTarget] = useState("paas");

  const analysis = useMemo(() => {
    const recommendation = recommendCloudModels(workload);
    const costBreakdown = calculateMonthlyCosts(workload);
    const elasticity = simulateElasticity(workload.trafficCurve, elasticityTarget);
    const breakEven = calculateBreakEvenAnalysis(workload, costBreakdown);
    const mixedPlan = calculateMixedPlan(workload, costBreakdown.selectedIaasVm.id);
    return { recommendation, costBreakdown, elasticity, breakEven, mixedPlan };
  }, [workload, elasticityTarget]);

  return (
    <WorkloadContext.Provider value={{ workload, setWorkload, elasticityTarget, setElasticityTarget, analysis }}>
      {children}
    </WorkloadContext.Provider>
  );
}

export function useWorkload() {
  const ctx = useContext(WorkloadContext);
  if (!ctx) throw new Error("useWorkload must be used within a WorkloadProvider");
  return ctx;
}
