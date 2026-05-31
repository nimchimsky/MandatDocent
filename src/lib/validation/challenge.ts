import { z } from "zod";

export const createChallengeSchema = z.object({
  proposalId: z.string().uuid(),
  challengeType: z.enum([
    "cost_underestimated",
    "wrong_authority",
    "worsens_equity",
    "creates_bureaucracy",
    "too_vague_to_negotiate",
    "cheaper_version_exists",
    "unintended_consequence",
    "legally_difficult",
    "department_counterargument",
  ]),
  body: z.string().trim().min(10).max(2000),
});

export const respondToChallengeSchema = z.object({
  challengeId: z.string().uuid(),
  response: z.string().trim().min(10).max(2000),
});
