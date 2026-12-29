import { z } from "zod";

export const WORKLOAD_TYPES = ["College ERP", "Food Delivery", "E-commerce", "Social Media", "Custom"];

export const workloadSchema = z.object({
  name: z.string().trim().min(2, "Workload name must be at least 2 characters").max(80),
  users: z.coerce.number().int().min(1, "At least 1 user is required").max(10000000),
  workloadType: z.enum(WORKLOAD_TYPES),
  trafficCurve: z.array(z.coerce.number().min(0).max(1000000)).length(24),
  storageGb: z.coerce.number().min(0).max(1000000),
  dataOutGb: z.coerce.number().min(0).max(1000000),
  needsOsControl: z.boolean(),
  dataOnCampus: z.boolean(),
});

export function validateWorkload(input) {
  const result = workloadSchema.safeParse(input);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      data: null,
    };
  }
  return { valid: true, errors: [], data: result.data };
}
