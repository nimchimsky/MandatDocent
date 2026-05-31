import { z } from "zod";

export const calculateProposalCostSchema = z.object({
  proposalId: z.string().uuid(),
  demandTierId: z.string().uuid(),
  costModelType: z.enum([
    "zero_or_regulatory_cost",
    "fixed_total_cost",
    "per_centre",
    "per_student",
    "per_group",
    "per_professional_fte",
    "per_hour",
    "per_square_meter",
    "per_unit_or_item",
    "mixed_model",
  ]),
  parameters: z.record(z.string(), z.unknown()).default({}),
  assumptionVersionIds: z.array(z.string().uuid()).default([]),
  uncertaintyLevel: z.enum(["low", "medium", "high"]),
  hiddenCostNote: z.string().max(1000).optional(),
  calculationNotes: z.string().max(2000).optional(),
});
