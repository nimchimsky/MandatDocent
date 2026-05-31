import { z } from "zod";

export const createProblemSchema = z.object({
  title: z.string().trim().min(8).max(160),
  description: z.string().trim().min(20).max(3000),
  categoryId: z.string().uuid().optional(),
  stageScope: z.enum(["primary", "secondary", "both"]),
  perceivedScope: z.enum(["centre", "comarca", "servei", "catalunya"]),
  documentedEvidence: z.string().trim().max(2000).optional(),
  confirmForMyCentre: z.boolean().default(true),
});

export const confirmProblemSchema = z.object({
  problemId: z.string().uuid(),
});
