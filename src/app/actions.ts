"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray, max } from "drizzle-orm";
import { ZodError, type ZodType } from "zod";
import { calculateCost } from "@/lib/domain/costing";
import {
  computeDistributionEvidenceLevel,
  computeEvidenceLevel,
} from "@/lib/domain/evidence";
import type { ActionResult } from "@/lib/domain/types";
import { getDb } from "@/lib/db/client";
import {
  ballotProposals,
  centres,
  costAssumptions,
  costAssumptionVersions,
  mandateDemandResponses,
  moderationLogs,
  phaseEvents,
  phases,
  problemConfirmations,
  problems,
  proposalChallenges,
  proposalProblems,
  proposalCostAssumptionVersions,
  proposalCosts,
  proposalMerges,
  proposals,
  processCycles,
  userProfileHistory,
  users,
  voteAllocations,
  votes,
  votingRounds,
} from "@/lib/db/schema";
import {
  getCurrentUser,
  requireOnboarded,
  requireOpenPhase,
  requireRole,
} from "@/lib/server/context";
import {
  costAssumptionInputFromFormData,
  decideMergeInputFromFormData,
  evidenceVerificationInputFromFormData,
  phaseActionInputFromFormData,
  problemInputFromFormData,
  profileInputFromFormData,
  proposeMergeInputFromFormData,
  proposalDraftInputFromFormData,
  trackingUpdateInputFromFormData,
} from "@/lib/form-parsers";
import {
  costAssumptionVersionSchema,
  decideMergeSchema,
  evidenceVerificationSchema,
  phaseActionSchema,
  proposeMergeSchema,
  trackingUpdateSchema,
} from "@/lib/validation/admin";
import { createChallengeSchema } from "@/lib/validation/challenge";
import { calculateProposalCostSchema } from "@/lib/validation/cost";
import { createProblemSchema } from "@/lib/validation/problem";
import { updateProfileSchema } from "@/lib/validation/profile";
import { proposalDraftSchema } from "@/lib/validation/proposal";
import { validateDraftBallot, validateSubmittedBallot } from "@/lib/validation/vote";

type Db = ReturnType<typeof getDb>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export type FormActionState = {
  ok: boolean;
  message?: string;
  error?: string;
  id?: string;
  fieldErrors?: Record<string, string[]>;
};

async function validate<T>(schema: ZodType<T>, input: unknown): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: schema.parse(input) };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        ok: false,
        error: "Revisa els camps del formulari.",
        fieldErrors: error.flatten().fieldErrors,
      };
    }
    return { ok: false, error: "No s'ha pogut validar l'entrada." };
  }
}

export async function createProblem(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(createProblemSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    requireOnboarded(user);
    const { cycle } = await requireOpenPhase("problems", db);

    const [created] = await db.transaction(async (tx) => {
      const [problem] = await tx
        .insert(problems)
        .values({
          processCycleId: cycle.id,
          title: parsed.data.title,
          description: parsed.data.description,
          category: parsed.data.categoryId,
          stageScope: parsed.data.stageScope,
          perceivedScope: parsed.data.perceivedScope,
          documentedEvidence: parsed.data.documentedEvidence,
          createdBy: user.id,
          centreId: user.centre!.id,
        })
        .returning();

      if (parsed.data.confirmForMyCentre && problem) {
        await tx.insert(problemConfirmations).values({
          problemId: problem.id,
          userId: user.id,
          centreId: user.centre!.id,
          comarcaId: user.centre!.comarcaId,
          serviceId: user.centre!.serviceId,
          professionalProfile: user.professionalProfile!,
        });
      }

      if (problem) {
        await recomputeProblemEvidence(tx, problem.id);
      }

      return [problem];
    });

    if (!created) {
      throw new Error("No s'ha pogut crear el problema.");
    }

    revalidatePath("/problemes");
    return {
      data: { id: created.id },
      message: "Problema creat i evidencia recalculada.",
    };
  });
}

export async function createProblemFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await createProblem(problemInputFromFormData(formData));
  return toFormState(result);
}

export async function updateProfile(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(updateProfileSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    const centre = await db.query.centres.findFirst({
      where: eq(centres.id, parsed.data.centreId),
    });

    if (!centre || !centre.isActive) {
      throw new Error("El centre seleccionat no es valid.");
    }

    await db.transaction(async (tx) => {
      await tx.insert(userProfileHistory).values({
        userId: user.id,
        previousProfile: user.professionalProfile,
        newProfile: parsed.data.professionalProfile,
        previousCentreId: user.primaryCentreId,
        newCentreId: centre.id,
      });

      await tx
        .update(users)
        .set({
          professionalProfile: parsed.data.professionalProfile,
          primaryCentreId: centre.id,
          onboardingCompletedAt: new Date(),
          privacyAcknowledgedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));
    });

    revalidatePath("/perfil");
    return {
      data: { id: user.id },
      message: "Perfil desat i historial registrat.",
    };
  });
}

export async function updateProfileFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await updateProfile(profileInputFromFormData(formData));
  return toFormState(result);
}

export async function createProposalDraft(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(proposalDraftSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    requireOnboarded(user);
    const { cycle } = await requireOpenPhase("proposals", db);

    const [proposal] = await db.transaction(async (tx) => {
      if (parsed.data.problemId) {
        const linkedProblem = await tx.query.problems.findFirst({
          where: and(
            eq(problems.id, parsed.data.problemId),
            eq(problems.processCycleId, cycle.id),
          ),
        });
        if (!linkedProblem) {
          throw new Error("El problema vinculat no pertany al cicle actiu.");
        }
      }

      const [createdProposal] = await tx.insert(proposals).values({
        processCycleId: cycle.id,
        title: parsed.data.title?.trim() || "Esborrany sense titol",
        summary: parsed.data.summary?.trim() || "Resum pendent",
        category: parsed.data.categoryId ?? "sense categoria",
        stageScope: "both",
        territorialScope: "catalunya",
        targetPopulation: "",
        problemDefinition: "",
        currentSituation: "",
        implementationLevel: "departament",
        competentAuthority: "departament",
        timeframe: "one_school_year",
        authorId: user.id,
        authorCentreId: user.centre!.id,
        lifecycleStatus: "draft",
        readinessStatus: "incomplete",
        ballotEligibilityStatus: "incomplete",
      }).returning();

      if (createdProposal && parsed.data.problemId) {
        await tx.insert(proposalProblems).values({
          proposalId: createdProposal.id,
          problemId: parsed.data.problemId,
        });
      }

      return [createdProposal];
    });

    if (!proposal) {
      throw new Error("No s'ha pogut crear l'esborrany.");
    }

    revalidatePath("/les-meves-propostes");
    return {
      data: { id: proposal.id },
      message: "Esborrany creat.",
    };
  });
}

export async function createProposalDraftFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const result = await createProposalDraft(proposalDraftInputFromFormData(formData));
  return toFormState(result);
}

export async function calculateProposalCost(input: unknown) {
  const parsed = await validate(calculateProposalCostSchema, input);
  if (!parsed.ok) return parsed;

  const params = parsed.data.parameters as {
    quantity?: number;
    unitCostEur?: number;
  };

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    requireOnboarded(user);

    const estimate = calculateCost({
      model: parsed.data.costModelType,
      quantity: params.quantity,
      unitCostEur: params.unitCostEur,
    });

    const [cost] = await db.transaction(async (tx) => {
      const proposal = await tx.query.proposals.findFirst({
        where: eq(proposals.id, parsed.data.proposalId),
      });

      if (!proposal) {
        throw new Error("No s'ha trobat la proposta.");
      }

      if (proposal.authorId !== user.id) {
        throw new Error("Nomes l'autor o admin pot editar el cost.");
      }

      if (parsed.data.assumptionVersionIds.length) {
        const assumptionRows = await tx
          .select()
          .from(costAssumptionVersions)
          .where(inArray(costAssumptionVersions.id, parsed.data.assumptionVersionIds));

        if (assumptionRows.length !== parsed.data.assumptionVersionIds.length) {
          throw new Error("Hi ha suposits de cost inexistents.");
        }
      }

      const [createdCost] = await tx
        .insert(proposalCosts)
        .values({
          proposalId: parsed.data.proposalId,
          demandTierId: parsed.data.demandTierId,
          costModelType: parsed.data.costModelType,
          estimatedAnnualCostEur: String(estimate.estimatedAnnualCostEur),
          estimatedOneOffCostEur: String(estimate.estimatedOneOffCostEur),
          estimatedFirstYearCostEur: String(estimate.estimatedFirstYearCostEur),
          estimatedRecurringYearlyCostEur: String(
            estimate.estimatedRecurringYearlyCostEur,
          ),
          uncertaintyLevel: parsed.data.uncertaintyLevel,
          calculationMode: "calculated",
          parameters: parsed.data.parameters,
          calculationNotes:
            parsed.data.calculationNotes ??
            "Calcul automatic amb el model de cost seleccionat.",
          hiddenCostNote: parsed.data.hiddenCostNote,
          createdBy: user.id,
        })
        .returning();

      if (createdCost && parsed.data.assumptionVersionIds.length) {
        await tx.insert(proposalCostAssumptionVersions).values(
          parsed.data.assumptionVersionIds.map((versionId) => ({
            proposalCostId: createdCost.id,
            costAssumptionVersionId: versionId,
          })),
        );
      }

      return [createdCost];
    });

    if (!cost) {
      throw new Error("No s'ha pogut desar el cost.");
    }

    revalidatePath(`/propostes/${parsed.data.proposalId}`);
    return { data: estimate };
  });
}

export async function createChallenge(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(createChallengeSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    requireOnboarded(user);
    await requireOpenPhase("deliberation", db);

    const [challenge] = await db.insert(proposalChallenges).values({
      proposalId: parsed.data.proposalId,
      userId: user.id,
      challengeType: parsed.data.challengeType,
      body: parsed.data.body,
      status: "visible",
    }).returning();

    if (!challenge) {
      throw new Error("No s'ha pogut crear el repte.");
    }

    revalidatePath(`/propostes/${parsed.data.proposalId}`);
    return {
      data: { id: challenge.id },
      message: "Repte creat. No inclou dades personals.",
    };
  });
}

export async function saveDraftBallot(input: unknown): Promise<ActionResult<{ total: number }>> {
  try {
    const parsed = validateDraftBallot(input);
    return await action(async () => {
      const total = parsed.allocations.reduce((sum, item) => sum + item.points, 0);
      await persistBallot(parsed.allocations, "draft");
      revalidatePath("/vot");
      return { data: { total } };
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Vot invalid." };
  }
}

export async function submitBallot(input: unknown): Promise<ActionResult<{ total: number }>> {
  try {
    const parsed = validateSubmittedBallot(input);
    return await action(async () => {
      const total = parsed.allocations.reduce((sum, item) => sum + item.points, 0);
      await persistBallot(parsed.allocations.filter((item) => item.points > 0), "submitted");
      revalidatePath("/resultats");
      revalidatePath("/vot/resum");
      return {
        data: { total },
        message: "Vot enviat i bloquejat.",
      };
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Vot invalid." };
  }
}

export async function openPhase(input: unknown): Promise<ActionResult<{ phase: string }>> {
  const parsed = await validate(phaseActionSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["admin", "superadmin"]);
    const cycle = await db.query.processCycles.findFirst({
      where: eq(processCycles.isActive, true),
    });

    if (!cycle) throw new Error("No hi ha cap cicle actiu configurat.");
    if (parsed.data.phase === "budget_vote" && !cycle.methodologyVersionId) {
      throw new Error("Cal bloquejar la metodologia abans d'obrir el vot.");
    }

    await db.transaction(async (tx) => {
      await tx
        .update(phases)
        .set({ status: "completed", closedAt: new Date(), closedBy: user.id })
        .where(and(eq(phases.processCycleId, cycle.id), eq(phases.status, "open")));

      const previous = await tx.query.phases.findFirst({
        where: and(eq(phases.processCycleId, cycle.id), eq(phases.phase, parsed.data.phase)),
      });

      await tx
        .insert(phases)
        .values({
          processCycleId: cycle.id,
          phase: parsed.data.phase,
          status: "open",
          openedAt: new Date(),
          openedBy: user.id,
        })
        .onConflictDoUpdate({
          target: [phases.processCycleId, phases.phase],
          set: {
            status: "open",
            openedAt: new Date(),
            closedAt: null,
            openedBy: user.id,
          },
        });

      await tx.insert(phaseEvents).values({
        processCycleId: cycle.id,
        phase: parsed.data.phase,
        fromStatus: previous?.status,
        toStatus: "open",
        eventType: "opened",
        publicReason: parsed.data.publicReason,
        actorId: user.id,
      });

      await audit(tx, user.id, "open_phase", "phase", cycle.id, parsed.data.publicReason);
    });

    revalidatePath("/");
    revalidatePath("/admin/fases");
    return { data: { phase: parsed.data.phase }, message: "Fase oberta." };
  });
}

export async function closePhase(input: unknown): Promise<ActionResult<{ phase: string }>> {
  const parsed = await validate(phaseActionSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["admin", "superadmin"]);
    const cycle = await db.query.processCycles.findFirst({
      where: eq(processCycles.isActive, true),
    });

    if (!cycle) throw new Error("No hi ha cap cicle actiu configurat.");

    await db.transaction(async (tx) => {
      const previous = await tx.query.phases.findFirst({
        where: and(eq(phases.processCycleId, cycle.id), eq(phases.phase, parsed.data.phase)),
      });

      await tx
        .update(phases)
        .set({ status: "completed", closedAt: new Date(), closedBy: user.id })
        .where(and(eq(phases.processCycleId, cycle.id), eq(phases.phase, parsed.data.phase)));

      await tx.insert(phaseEvents).values({
        processCycleId: cycle.id,
        phase: parsed.data.phase,
        fromStatus: previous?.status,
        toStatus: "completed",
        eventType: "closed",
        publicReason: parsed.data.publicReason,
        actorId: user.id,
      });

      await audit(tx, user.id, "close_phase", "phase", cycle.id, parsed.data.publicReason);
    });

    revalidatePath("/");
    revalidatePath("/admin/fases");
    return { data: { phase: parsed.data.phase }, message: "Fase tancada." };
  });
}

export async function openPhaseFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(await openPhase(phaseActionInputFromFormData(formData)));
}

export async function closePhaseFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(await closePhase(phaseActionInputFromFormData(formData)));
}

export async function verifyDocumentedEvidence(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(evidenceVerificationSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["admin", "superadmin"]);

    await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(problems)
        .set({
          documentedEvidenceVerifiedAt: parsed.data.verified ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(problems.id, parsed.data.problemId))
        .returning();

      if (!updated) throw new Error("No s'ha trobat el problema.");
      await recomputeProblemEvidence(tx, updated.id);
      await audit(
        tx,
        user.id,
        "verify_documented_evidence",
        "problem",
        updated.id,
        parsed.data.publicReason,
      );
    });

    revalidatePath("/admin/problemes");
    revalidatePath(`/problemes/${parsed.data.problemId}`);
    return {
      data: { id: parsed.data.problemId },
      message: parsed.data.verified ? "Evidencia verificada." : "Verificacio retirada.",
    };
  });
}

export async function verifyDocumentedEvidenceFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(
    await verifyDocumentedEvidence(evidenceVerificationInputFromFormData(formData)),
  );
}

export async function proposeMerge(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(proposeMergeSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["synthesiser", "admin", "superadmin"]);
    await requireOpenPhase("consolidation", db);

    const [merge] = await db
      .insert(proposalMerges)
      .values({
        sourceProposalId: parsed.data.sourceProposalId,
        targetProposalId: parsed.data.targetProposalId,
        proposedBy: user.id,
        publicRationale: parsed.data.publicRationale,
        status: "proposed",
      })
      .returning();

    if (!merge) throw new Error("No s'ha pogut crear la fusio.");
    revalidatePath("/admin/fusions");
    return { data: { id: merge.id }, message: "Fusio proposada." };
  });
}

export async function decideMerge(input: unknown): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(decideMergeSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["admin", "superadmin"]);

    await db.transaction(async (tx) => {
      const merge = await tx.query.proposalMerges.findFirst({
        where: eq(proposalMerges.id, parsed.data.mergeId),
      });
      if (!merge) throw new Error("No s'ha trobat la proposta de fusio.");

      await tx
        .update(proposalMerges)
        .set({
          status: parsed.data.approved ? "approved" : "rejected",
          approvedBy: parsed.data.approved ? user.id : null,
          decidedAt: new Date(),
        })
        .where(eq(proposalMerges.id, merge.id));

      if (parsed.data.approved) {
        await tx
          .update(proposals)
          .set({
            lifecycleStatus: "merged",
            ballotEligibilityStatus: "merged",
            mergedIntoProposalId: merge.targetProposalId,
            updatedAt: new Date(),
          })
          .where(eq(proposals.id, merge.sourceProposalId));
      }

      await audit(
        tx,
        user.id,
        parsed.data.approved ? "approve_merge" : "reject_merge",
        "proposal_merge",
        merge.id,
        parsed.data.publicReason,
      );
    });

    revalidatePath("/admin/fusions");
    revalidatePath("/propostes");
    return {
      data: { id: parsed.data.mergeId },
      message: parsed.data.approved ? "Fusio aprovada." : "Fusio rebutjada.",
    };
  });
}

export async function proposeMergeFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(await proposeMerge(proposeMergeInputFromFormData(formData)));
}

export async function decideMergeFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(await decideMerge(decideMergeInputFromFormData(formData)));
}

export async function createCostAssumptionVersion(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(costAssumptionVersionSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["admin", "superadmin"]);

    const [version] = await db.transaction(async (tx) => {
      const [assumption] = await tx
        .insert(costAssumptions)
        .values({
          key: parsed.data.key,
          labelCa: parsed.data.labelCa,
          unit: parsed.data.unit,
          locked: parsed.data.locked,
        })
        .onConflictDoUpdate({
          target: costAssumptions.key,
          set: {
            labelCa: parsed.data.labelCa,
            unit: parsed.data.unit,
            locked: parsed.data.locked,
            updatedAt: new Date(),
          },
        })
        .returning();

      if (!assumption) throw new Error("No s'ha pogut desar el suposit.");

      const [lastVersion] = await tx
        .select({ versionNumber: max(costAssumptionVersions.versionNumber) })
        .from(costAssumptionVersions)
        .where(eq(costAssumptionVersions.assumptionId, assumption.id));
      const nextVersion = Number(lastVersion?.versionNumber ?? 0) + 1;
      const [createdVersion] = await tx
        .insert(costAssumptionVersions)
        .values({
          assumptionId: assumption.id,
          valueEur: String(parsed.data.valueEur),
          versionNumber: nextVersion,
          effectiveFrom: parsed.data.effectiveFrom,
          editedBy: user.id,
          editNote: parsed.data.editNote,
        })
        .returning();

      if (!createdVersion) throw new Error("No s'ha pogut crear la versio.");

      await tx
        .update(costAssumptions)
        .set({ currentVersionId: createdVersion.id, updatedAt: new Date() })
        .where(eq(costAssumptions.id, assumption.id));

      await audit(
        tx,
        user.id,
        "create_cost_assumption_version",
        "cost_assumption",
        assumption.id,
        parsed.data.editNote,
      );

      return [createdVersion];
    });

    revalidatePath("/admin/costos");
    return { data: { id: version.id }, message: "Versio de cost creada." };
  });
}

export async function createCostAssumptionVersionFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(
    await createCostAssumptionVersion(costAssumptionInputFromFormData(formData)),
  );
}

export async function updateTrackingResponse(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = await validate(trackingUpdateSchema, input);
  if (!parsed.ok) return parsed;

  return action(async () => {
    const db = getDb();
    const user = await getCurrentUser();
    await requireRole(user.id, ["admin", "superadmin"]);

    const [updated] = await db.transaction(async (tx) => {
      const [response] = await tx
        .update(mandateDemandResponses)
        .set({
          status: parsed.data.status,
          responseText: parsed.data.responseText,
          evidenceUrl: parsed.data.evidenceUrl,
          updatedBy: user.id,
          updatedAt: new Date(),
        })
        .where(eq(mandateDemandResponses.id, parsed.data.responseId))
        .returning();

      if (!response) throw new Error("No s'ha trobat la resposta de seguiment.");
      await audit(
        tx,
        user.id,
        "update_tracking_response",
        "mandate_demand_response",
        response.id,
        parsed.data.responseText ?? "Actualitzacio de seguiment",
      );
      return [response];
    });

    revalidatePath("/seguiment");
    revalidatePath("/admin/seguiment");
    return { data: { id: updated.id }, message: "Seguiment actualitzat." };
  });
}

export async function updateTrackingResponseFromForm(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return toFormState(await updateTrackingResponse(trackingUpdateInputFromFormData(formData)));
}

async function action<T>(
  fn: () => Promise<{ data: T; message?: string }>,
): Promise<ActionResult<T>> {
  try {
    const result = await fn();
    return { ok: true, ...result };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "No s'ha pogut completar l'accio.",
    };
  }
}

function toFormState<T>(result: ActionResult<T>): FormActionState {
  if (!result.ok) {
    return {
      ok: false,
      error: result.error,
      fieldErrors: result.fieldErrors,
    };
  }

  return {
    ok: true,
    message: result.message ?? "Accio completada.",
    id: getResultId(result.data),
  };
}

function getResultId(data: unknown): string | undefined {
  if (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    typeof data.id === "string"
  ) {
    return data.id;
  }

  return undefined;
}

async function audit(
  tx: Tx,
  actorId: string,
  actionType: string,
  entityType: string,
  entityId: string,
  publicReason: string,
) {
  await tx.insert(moderationLogs).values({
    actorId,
    actionType,
    entityType,
    entityId,
    publicReason,
    metadata: {},
  });
}

async function recomputeProblemEvidence(
  tx: Tx,
  problemId: string,
) {
  const confirmationRows = await tx
    .select({
      centreId: problemConfirmations.centreId,
      comarcaId: problemConfirmations.comarcaId,
      serviceId: problemConfirmations.serviceId,
      professionalProfile: problemConfirmations.professionalProfile,
    })
    .from(problemConfirmations)
    .where(eq(problemConfirmations.problemId, problemId));

  const byCentre = countBy(confirmationRows.map((row) => row.centreId));
  const centresByComarca = distinctNestedCount(
    confirmationRows,
    "comarcaId",
    "centreId",
  );
  const centresByService = distinctNestedCount(
    confirmationRows,
    "serviceId",
    "centreId",
  );
  const distinctCentres = new Set(confirmationRows.map((row) => row.centreId)).size;
  const distinctComarques = new Set(confirmationRows.map((row) => row.comarcaId)).size;
  const distinctServices = new Set(confirmationRows.map((row) => row.serviceId)).size;
  const distinctProfessionalProfiles = new Set(
    confirmationRows.map((row) => row.professionalProfile),
  ).size;
  const problem = await tx.query.problems.findFirst({
    where: eq(problems.id, problemId),
  });

  const stats = {
    confirmations: confirmationRows.length,
    maxConfirmationsInOneCentre: Math.max(0, ...byCentre.values()),
    maxDistinctCentresInOneTerritory: Math.max(
      0,
      ...centresByComarca.values(),
      ...centresByService.values(),
    ),
    distinctCentres,
    distinctComarques,
    distinctServices,
    distinctProfessionalProfiles,
    documentedEvidenceVerified: Boolean(problem?.documentedEvidenceVerifiedAt),
  };

  await tx
    .update(problems)
    .set({
      distributionEvidenceLevel: computeDistributionEvidenceLevel(stats),
      evidenceLevel: computeEvidenceLevel(stats),
      prevalenceCentresCount: distinctCentres,
      prevalenceComarquesCount: distinctComarques,
      prevalenceServicesCount: distinctServices,
      updatedAt: new Date(),
    })
    .where(eq(problems.id, problemId));
}

function countBy(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function distinctNestedCount<T extends Record<string, string>>(
  rows: T[],
  groupKey: keyof T,
  distinctKey: keyof T,
) {
  const groups = new Map<string, Set<string>>();
  for (const row of rows) {
    const key = row[groupKey];
    const distinctValue = row[distinctKey];
    const values = groups.get(key) ?? new Set<string>();
    values.add(distinctValue);
    groups.set(key, values);
  }
  return new Map([...groups].map(([key, values]) => [key, values.size]));
}

async function persistBallot(
  allocations: Array<{ proposalId: string; points: number }>,
  status: "draft" | "submitted",
) {
  const db = getDb();
  const user = await getCurrentUser();
  requireOnboarded(user);
  const { cycle } = await requireOpenPhase("budget_vote", db);
  const votingRound = await db.query.votingRounds.findFirst({
    where: and(
      eq(votingRounds.processCycleId, cycle.id),
      eq(votingRounds.status, "open"),
    ),
  });

  if (!votingRound) {
    throw new Error("No hi ha cap ronda de vot oberta.");
  }

  await db.transaction(async (tx) => {
    const existingVote = await tx.query.votes.findFirst({
      where: and(eq(votes.votingRoundId, votingRound.id), eq(votes.userId, user.id)),
    });

    if (existingVote?.status === "submitted") {
      throw new Error("El ballot enviat queda bloquejat.");
    }

    const allowedBallotRows = await tx
      .select({ proposalId: ballotProposals.proposalId })
      .from(ballotProposals)
      .where(eq(ballotProposals.votingRoundId, votingRound.id));
    const allowedProposalIds = new Set(allowedBallotRows.map((row) => row.proposalId));

    for (const allocation of allocations) {
      if (!allowedProposalIds.has(allocation.proposalId)) {
        throw new Error("Aquesta proposta encara no es elegible per al vot.");
      }
    }

    const vote =
      existingVote ??
      (
        await tx
          .insert(votes)
          .values({
            votingRoundId: votingRound.id,
            userId: user.id,
            status: "draft",
            voterCentreId: user.centre!.id,
            voterComarcaId: user.centre!.comarcaId,
            voterServiceId: user.centre!.serviceId,
            voterProfessionalProfile: user.professionalProfile!,
            voterStageGroup: user.professionalProfile!,
          })
          .returning()
      )[0];

    if (!vote) {
      throw new Error("No s'ha pogut crear el vot.");
    }

    await tx.delete(voteAllocations).where(eq(voteAllocations.voteId, vote.id));

    const positiveOrDraftAllocations =
      status === "submitted"
        ? allocations.filter((allocation) => allocation.points > 0)
        : allocations;

    if (positiveOrDraftAllocations.length) {
      await tx.insert(voteAllocations).values(
        positiveOrDraftAllocations.map((allocation) => ({
          voteId: vote.id,
          proposalId: allocation.proposalId,
          points: allocation.points,
        })),
      );
    }

    if (status === "submitted") {
      await tx
        .update(votes)
        .set({ status: "submitted", submittedAt: new Date(), updatedAt: new Date() })
        .where(eq(votes.id, vote.id));
    }
  });
}
