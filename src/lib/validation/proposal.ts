import { z } from "zod";

export const proposalDraftSchema = z.object({
  title: z.string().trim().min(5).max(180).optional(),
  summary: z.string().trim().min(10).max(1000).optional(),
  categoryId: z.string().uuid().optional(),
  problemId: z.string().uuid().optional(),
});

export const updateProposalSchema = z.object({
  title: z.string().trim().min(5).max(180),
  summary: z.string().trim().min(20).max(1200),
  targetPopulation: z.string().trim().min(5).max(1000),
  problemDefinition: z.string().trim().min(20).max(2000),
  currentSituation: z.string().trim().min(20).max(2000),
  fullDemand: z.string().trim().min(20).max(2500),
  minimumViableDemand: z.string().trim().max(2500).optional(),
  competentAuthority: z.enum(["centre", "departament", "parlament", "estat", "altre"]),
  implementationLevel: z.enum([
    "centre",
    "municipality",
    "servei",
    "departament",
    "parlament",
    "estat",
    "other",
  ]),
  timeframe: z.enum([
    "immediate",
    "one_term",
    "one_school_year",
    "two_school_years",
    "four_school_years",
    "structural",
  ]),
});

export const linkProposalProblemSchema = z.object({
  proposalId: z.string().uuid(),
  problemId: z.string().uuid(),
});
