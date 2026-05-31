import { z } from "zod";

export const phaseActionSchema = z.object({
  phase: z.enum([
    "problems",
    "proposals",
    "deliberation",
    "consolidation",
    "budget_vote",
    "final_report",
    "tracking",
  ]),
  publicReason: z.string().trim().min(8).max(1000),
});

export const evidenceVerificationSchema = z.object({
  problemId: z.string().uuid(),
  verified: z.boolean(),
  publicReason: z.string().trim().min(8).max(1000),
});

export const proposeMergeSchema = z.object({
  sourceProposalId: z.string().uuid(),
  targetProposalId: z.string().uuid(),
  publicRationale: z.string().trim().min(12).max(2000),
}).refine((value) => value.sourceProposalId !== value.targetProposalId, {
  message: "No es pot fusionar una proposta amb ella mateixa.",
  path: ["targetProposalId"],
});

export const decideMergeSchema = z.object({
  mergeId: z.string().uuid(),
  approved: z.boolean(),
  publicReason: z.string().trim().min(8).max(1000),
});

export const costAssumptionVersionSchema = z.object({
  key: z.string().trim().min(2).max(120),
  labelCa: z.string().trim().min(3).max(200),
  unit: z.string().trim().min(1).max(80),
  valueEur: z.coerce.number().nonnegative(),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  editNote: z.string().trim().min(8).max(1000),
  locked: z.boolean().default(true),
});

export const trackingUpdateSchema = z.object({
  responseId: z.string().uuid(),
  status: z.enum([
    "accepted",
    "partially_accepted",
    "rejected_with_reason",
    "no_response",
    "implemented_with_evidence",
    "broken_promise",
  ]),
  responseText: z.string().trim().max(3000).optional(),
  evidenceUrl: z.string().url().optional(),
});
