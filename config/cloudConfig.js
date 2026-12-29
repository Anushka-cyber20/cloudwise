export const SYSTEM_PARAMETERS = {
  TARGET_UTILISATION: 0.7,
  MINIMUM_INSTANCES: 1,
  SCALE_UP_DELAY_HOURS: 1,
  BILLING_HOURS_MONTH: 720,
  DAYS_PER_MONTH: 30,
};

export const ABES_RATE_CARD = {
  IAAS_VMS: {
    small: { id: "small", name: "IaaS VM Small", vcpu: 2, ramGb: 4, hourlyRate: 4, capacityRps: 100 },
    medium: { id: "medium", name: "IaaS VM Medium", vcpu: 4, ramGb: 8, hourlyRate: 8, capacityRps: 200 },
    large: { id: "large", name: "IaaS VM Large", vcpu: 8, ramGb: 16, hourlyRate: 16, capacityRps: 400 },
  },
  RESERVED_IAAS: { discountRate: 0.4, effectiveMultiplier: 0.6, billingHours: 720 },
  PAAS: { name: "PaaS App Instance", hourlyRate: 6, capacityRps: 150, scalesOneAtATime: true },
  SAAS: { name: "SaaS Subscription", monthlyPerUser: 150, capacityRps: Infinity },
  ON_PREMISE: {
    name: "On-Premise Server (= VM Large)",
    oneTimeCost: 240000,
    amortizationMonths: 36,
    monthlyUpkeep: 3000,
    capacityRps: 400,
  },
  STORAGE: { ratePerGbMonth: 2 },
  DATA_TRANSFER: { ratePerGbOut: 5 },
};

export const WORKLOAD_TEMPLATES = {
  "College ERP": {
    label: "College ERP",
    description: "High traffic during 9 AM – 5 PM college hours, low overnight.",
    defaultUsers: 800,
    defaultStorageGb: 120,
    defaultDataOutGb: 200,
    needsOsControl: false,
    dataOnCampus: true,
    trafficCurve: [10, 8, 5, 5, 6, 12, 25, 60, 140, 220, 260, 280, 240, 210, 250, 270, 230, 150, 80, 50, 35, 25, 18, 12],
  },
  "Food Delivery": {
    label: "Food Delivery",
    description: "Sharp lunch (12–2 PM) and dinner (7–10 PM) spikes.",
    defaultUsers: 2500,
    defaultStorageGb: 250,
    defaultDataOutGb: 600,
    needsOsControl: false,
    dataOnCampus: false,
    trafficCurve: [20, 12, 8, 5, 5, 10, 25, 45, 70, 90, 130, 240, 320, 290, 160, 110, 120, 170, 280, 380, 360, 250, 120, 50],
  },
  "E-commerce": {
    label: "E-commerce",
    description: "Steady daytime shopping with evening peak (6–11 PM).",
    defaultUsers: 5000,
    defaultStorageGb: 500,
    defaultDataOutGb: 1200,
    needsOsControl: true,
    dataOnCampus: false,
    trafficCurve: [35, 20, 15, 12, 15, 22, 40, 75, 120, 160, 190, 210, 220, 205, 195, 210, 240, 290, 350, 410, 430, 380, 220, 90],
  },
};
