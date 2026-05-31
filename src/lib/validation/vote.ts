import { z } from "zod";

export const voteAllocationSchema = z.object({
  proposalId: z.string().uuid(),
  points: z.number().int().min(0).max(40),
});

export const ballotSchema = z.object({
  allocations: z.array(voteAllocationSchema),
});

export function validateDraftBallot(input: unknown) {
  const parsed = ballotSchema.parse(input);
  const total = parsed.allocations.reduce(
    (sum, allocation) => sum + allocation.points,
    0,
  );

  if (total > 100) {
    throw new Error("La suma de punts no pot superar 100.");
  }

  return parsed;
}

export function validateSubmittedBallot(input: unknown) {
  const parsed = validateDraftBallot(input);
  const total = parsed.allocations.reduce(
    (sum, allocation) => sum + allocation.points,
    0,
  );

  if (total !== 100) {
    throw new Error("L'enviament final ha de sumar exactament 100 punts.");
  }

  return parsed;
}
