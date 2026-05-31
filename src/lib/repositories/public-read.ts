import { count, countDistinct, desc, eq, sql } from "drizzle-orm";
import {
  activeCycle as demoActiveCycle,
  centres as demoCentres,
  problems as demoProblems,
  proposals as demoProposals,
  representativity as demoRepresentativity,
  trackingResponses as demoTrackingResponses,
} from "@/lib/demo-data";
import {
  computeAgreementDimension,
  computeConsensusTier,
  computeMandateStrength,
} from "@/lib/domain/consensus";
import { classifyCostRealism, pointsPerEuro } from "@/lib/domain/costing";
import type {
  AgreementDimensionResult,
  ConsensusTier,
  CostModelType,
  EvidenceLevel,
  MandateStrength,
} from "@/lib/domain/types";
import { getDb } from "@/lib/db/client";
import {
  centres,
  comarques,
  educationalServices,
  mandateDemandResponses,
  problemConfirmations,
  problems,
  proposalCosts,
  proposalProblems,
  proposalReadiness,
  proposals,
  voteAllocations,
  votes,
  votingRounds,
} from "@/lib/db/schema";
import type {
  ActiveCycleReadModel,
  CentreReadModel,
  HomeReadModel,
  ProblemReadModel,
  ProposalCostReadModel,
  ProposalReadModel,
  ProposalReadinessReadModel,
  ProposalResultReadModel,
  RepresentativityReadModel,
  TrackingResponseReadModel,
} from "@/lib/read-models";

export async function getHomeReadModel(): Promise<HomeReadModel> {
  const [activeCycle, problemRows, proposalRows, representativity] =
    await Promise.all([
      getActiveCycleReadModel(),
      listProblems(),
      listProposals(),
      getRepresentativityReadModel(),
    ]);

  return {
    activeCycle,
    problems: problemRows,
    proposals: proposalRows,
    representativity,
  };
}

export async function getActiveCycleReadModel(): Promise<ActiveCycleReadModel> {
  if (!hasDatabase()) return demoActiveCycle;

  try {
    const db = getDb();
    const row = await db.query.processCycles.findFirst({
      where: (table, { eq }) => eq(table.isActive, true),
    });
    if (!row) return demoActiveCycle;

    const openPhase = await db.query.phases.findFirst({
      where: (table, { and, eq }) =>
        and(eq(table.processCycleId, row.id), eq(table.status, "open")),
    });

    return {
      title: row.title,
      scopeLabel: row.scopeLabel ?? "Abast no configurat",
      phase: openPhase?.phase ?? "sense fase oberta",
      decisionWindow: row.decisionWindowLabel ?? "finestra pendent",
      methodologyLockedAt: row.updatedAt.toISOString().slice(0, 10),
    };
  } catch {
    return demoActiveCycle;
  }
}

export async function listCentres(): Promise<CentreReadModel[]> {
  if (!hasDatabase()) return demoCentres;

  try {
    const db = getDb();
    const rows = await db
      .select({
        id: centres.id,
        name: centres.name,
        municipality: centres.municipality,
        comarca: comarques.name,
        service: educationalServices.name,
        ownership: centres.ownership,
      })
      .from(centres)
      .leftJoin(comarques, eq(centres.comarcaId, comarques.id))
      .leftJoin(educationalServices, eq(centres.serviceId, educationalServices.id))
      .orderBy(centres.name);

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      municipality: row.municipality,
      comarca: row.comarca ?? "sense comarca",
      service: row.service ?? "sense servei",
      ownership: row.ownership,
    }));
  } catch {
    return demoCentres;
  }
}

export async function listProblems(): Promise<ProblemReadModel[]> {
  if (!hasDatabase()) return demoProblems;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(problems)
      .orderBy(desc(problems.prevalenceCentresCount), problems.title);
    const profileCounts = await db
      .select({
        problemId: problemConfirmations.problemId,
        profiles: countDistinct(problemConfirmations.professionalProfile),
      })
      .from(problemConfirmations)
      .groupBy(problemConfirmations.problemId);
    const profilesByProblem = new Map(
      profileCounts.map((row) => [row.problemId, Number(row.profiles)]),
    );

    return rows.map((row) => mapProblem(row, profilesByProblem.get(row.id) ?? 0));
  } catch {
    return demoProblems;
  }
}

export async function getProblem(id: string): Promise<ProblemReadModel | null> {
  const rows = await listProblems();
  return rows.find((row) => row.id === id) ?? null;
}

export async function listProposals(): Promise<ProposalReadModel[]> {
  if (!hasDatabase()) return demoProposals;

  try {
    const db = getDb();
    const proposalRows = await db.select().from(proposals).orderBy(proposals.title);
    const allProblems = await listProblems();
    const problemsById = new Map(allProblems.map((problem) => [problem.id, problem]));

    return Promise.all(
      proposalRows.map(async (proposal) => {
        const [linkedRows, readinessRow, fullTier, minimumTier, costRow, result] =
          await Promise.all([
            db
              .select()
              .from(proposalProblems)
              .where(eq(proposalProblems.proposalId, proposal.id)),
            db.query.proposalReadiness.findFirst({
              where: eq(proposalReadiness.proposalId, proposal.id),
            }),
            db.query.proposalDemandTiers.findFirst({
              where: (table, { and, eq }) =>
                and(eq(table.proposalId, proposal.id), eq(table.tierType, "full")),
            }),
            db.query.proposalDemandTiers.findFirst({
              where: (table, { and, eq }) =>
                and(
                  eq(table.proposalId, proposal.id),
                  eq(table.tierType, "minimum_viable"),
                ),
            }),
            db.query.proposalCosts.findFirst({
              where: eq(proposalCosts.proposalId, proposal.id),
              orderBy: (table, { desc }) => [desc(table.createdAt)],
            }),
            getProposalResultReadModel(proposal.id),
          ]);
        const linkedProblems = linkedRows
          .map((row) => problemsById.get(row.problemId))
          .filter((problem): problem is ProblemReadModel => Boolean(problem));

        return mapProposal({
          proposal,
          linkedProblems,
          readiness: readinessRow ? mapReadiness(readinessRow) : null,
          fullDemand: fullTier?.measure ?? proposal.summary,
          minimumViableDemand:
            minimumTier?.measure ??
            "Demanda minima viable pendent de concretar.",
          cost: costRow ? mapCost(costRow) : zeroCost(),
          result,
        });
      }),
    );
  } catch {
    return demoProposals;
  }
}

export async function getProposal(id: string): Promise<ProposalReadModel | null> {
  const rows = await listProposals();
  return rows.find((row) => row.id === id) ?? null;
}

export async function getRepresentativityReadModel(): Promise<RepresentativityReadModel> {
  if (!hasDatabase()) return demoRepresentativity;

  try {
    const db = getDb();
    const [participantCount] = await db.select({ value: count() }).from(votes);
    const [representedCentres] = await db
      .select({ value: countDistinct(votes.voterCentreId) })
      .from(votes);
    const [scopedCentres] = await db.select({ value: count() }).from(centres);
    const serviceRows = await db
      .select({
        label: educationalServices.name,
        participants: count(votes.id),
        centres: countDistinct(votes.voterCentreId),
      })
      .from(votes)
      .leftJoin(educationalServices, eq(votes.voterServiceId, educationalServices.id))
      .groupBy(educationalServices.name);

    return {
      participants: Number(participantCount?.value ?? 0),
      representedCentres: Number(representedCentres?.value ?? 0),
      scopedCentres: Number(scopedCentres?.value ?? 0),
      services: serviceRows.map((row) => ({
        label: row.label ?? "servei desconegut",
        participants: Number(row.participants),
        centres: Number(row.centres),
      })),
      weakSpots: [
        "Les cel.les petites s'han de llegir com a dades insuficients.",
        "La cobertura territorial depen dels centres amb vot o confirmacio.",
      ],
    };
  } catch {
    return demoRepresentativity;
  }
}

export async function listTrackingResponses(): Promise<TrackingResponseReadModel[]> {
  if (!hasDatabase()) return demoTrackingResponses as TrackingResponseReadModel[];

  try {
    const db = getDb();
    const [proposalRows, responseRows] = await Promise.all([
      listProposals(),
      db.select().from(mandateDemandResponses),
    ]);
    const proposalsById = new Map(proposalRows.map((proposal) => [proposal.id, proposal]));

    return responseRows
      .map((row) => {
        const proposal = proposalsById.get(row.proposalId);
        if (!proposal) return null;
        return {
          proposal,
          authority: proposal.competentAuthority,
          status: row.status,
          updatedAt: row.updatedAt.toISOString().slice(0, 10),
          response: row.responseText ?? "Sense resposta institucional registrada.",
        };
      })
      .filter(
        (row): row is TrackingResponseReadModel =>
          row !== null,
      );
  } catch {
    return demoTrackingResponses as TrackingResponseReadModel[];
  }
}

export async function getAdminOverview() {
  const [centreRows, problemRows, proposalRows, representativity] =
    await Promise.all([
      listCentres(),
      listProblems(),
      listProposals(),
      getRepresentativityReadModel(),
    ]);

  return { centres: centreRows, problems: problemRows, proposals: proposalRows, representativity };
}

async function getProposalResultReadModel(
  proposalId: string,
): Promise<ProposalResultReadModel> {
  const db = getDb();
  const [activeRound] = await db
    .select()
    .from(votingRounds)
    .orderBy(desc(votingRounds.createdAt))
    .limit(1);

  if (!activeRound) return emptyResult();

  const [totalRow] = await db
    .select({
      totalPoints: sql<number>`coalesce(sum(${voteAllocations.points}), 0)`,
      votersFundingProposal: countDistinct(voteAllocations.voteId),
    })
    .from(voteAllocations)
    .innerJoin(votes, eq(voteAllocations.voteId, votes.id))
    .where(eq(voteAllocations.proposalId, proposalId));
  const [activeVotersRow] = await db
    .select({ activeVoters: count() })
    .from(votes)
    .where(eq(votes.votingRoundId, activeRound.id));
  const totalPoints = Number(totalRow?.totalPoints ?? 0);
  const votersFundingProposal = Number(totalRow?.votersFundingProposal ?? 0);
  const activeVoters = Number(activeVotersRow?.activeVoters ?? 0);
  const reach = activeVoters ? votersFundingProposal / activeVoters : 0;
  const percentAvailablePoints = activeVoters ? totalPoints / (activeVoters * 100) : 0;
  const dimensions = await getAgreementDimensions(proposalId, activeRound.id);
  const consensusTier = computeConsensusTier({ globalReach: reach, dimensions });
  const mandateStrength = computeMandateStrength({
    consensusTier,
    coverageLevel: activeVoters >= 25 ? "high" : activeVoters >= 10 ? "medium" : "low",
    problemDistributionEvidenceLevel: null,
    costed: true,
    reach,
    intensityPercent: percentAvailablePoints,
    territoriesWithSupport: dimensions
      .find((dimension) => dimension.dimension === "territory")
      ?.strata.filter((stratum) => stratum.votersFundingProposal > 0).length ?? 0,
    strongWithinOneStageOrProfile: false,
  });
  const cost = await db.query.proposalCosts.findFirst({
    where: eq(proposalCosts.proposalId, proposalId),
    orderBy: (table, { desc }) => [desc(table.createdAt)],
  });

  return {
    totalPoints,
    activeVoters,
    votersFundingProposal,
    reach,
    percentAvailablePoints,
    pointsPerEuro: pointsPerEuro(
      totalPoints,
      cost ? Number(cost.estimatedFirstYearCostEur) : null,
    ),
    consensusTier,
    mandateStrength,
    dimensions,
  };
}

async function getAgreementDimensions(
  proposalId: string,
  votingRoundId: string,
): Promise<AgreementDimensionResult[]> {
  const db = getDb();
  const stageRows = await db
    .select({
      stratumId: votes.voterStageGroup,
      activeVoters: countDistinct(votes.id),
      votersFundingProposal: sql<number>`count(distinct case when ${voteAllocations.proposalId} = ${proposalId} and ${voteAllocations.points} > 0 then ${votes.id} end)`,
    })
    .from(votes)
    .leftJoin(voteAllocations, eq(voteAllocations.voteId, votes.id))
    .where(eq(votes.votingRoundId, votingRoundId))
    .groupBy(votes.voterStageGroup);
  const territoryRows = await db
    .select({
      stratumId: votes.voterServiceId,
      label: educationalServices.name,
      activeVoters: countDistinct(votes.id),
      votersFundingProposal: sql<number>`count(distinct case when ${voteAllocations.proposalId} = ${proposalId} and ${voteAllocations.points} > 0 then ${votes.id} end)`,
    })
    .from(votes)
    .leftJoin(voteAllocations, eq(voteAllocations.voteId, votes.id))
    .leftJoin(educationalServices, eq(votes.voterServiceId, educationalServices.id))
    .where(eq(votes.votingRoundId, votingRoundId))
    .groupBy(votes.voterServiceId, educationalServices.name);
  const profileRows = await db
    .select({
      stratumId: votes.voterProfessionalProfile,
      activeVoters: countDistinct(votes.id),
      votersFundingProposal: sql<number>`count(distinct case when ${voteAllocations.proposalId} = ${proposalId} and ${voteAllocations.points} > 0 then ${votes.id} end)`,
    })
    .from(votes)
    .leftJoin(voteAllocations, eq(voteAllocations.voteId, votes.id))
    .where(eq(votes.votingRoundId, votingRoundId))
    .groupBy(votes.voterProfessionalProfile);

  return [
    computeAgreementDimension(
      "stage",
      stageRows.map((row) => ({
        stratumId: row.stratumId,
        label: row.stratumId,
        activeVoters: Number(row.activeVoters),
        votersFundingProposal: Number(row.votersFundingProposal),
      })),
    ),
    computeAgreementDimension(
      "territory",
      territoryRows.map((row) => ({
        stratumId: row.stratumId,
        label: row.label ?? row.stratumId,
        activeVoters: Number(row.activeVoters),
        votersFundingProposal: Number(row.votersFundingProposal),
      })),
    ),
    computeAgreementDimension(
      "profile",
      profileRows.map((row) => ({
        stratumId: row.stratumId,
        label: row.stratumId,
        activeVoters: Number(row.activeVoters),
        votersFundingProposal: Number(row.votersFundingProposal),
      })),
    ),
  ];
}

function mapProblem(
  row: typeof problems.$inferSelect,
  profiles: number,
): ProblemReadModel {
  return {
    id: row.id,
    title: row.title,
    category: row.category ?? "sense categoria",
    description: row.description,
    centres: row.prevalenceCentresCount,
    comarques: row.prevalenceComarquesCount,
    services: row.prevalenceServicesCount,
    profiles,
    evidenceLevel: row.evidenceLevel as EvidenceLevel | null,
    distributionEvidenceLevel: row.distributionEvidenceLevel as EvidenceLevel | null,
  };
}

function mapProposal(input: {
  proposal: typeof proposals.$inferSelect;
  linkedProblems: ProblemReadModel[];
  readiness: ProposalReadinessReadModel | null;
  fullDemand: string;
  minimumViableDemand: string;
  cost: ProposalCostReadModel;
  result: ProposalResultReadModel;
}): ProposalReadModel {
  const prevalence = Math.max(0, ...input.linkedProblems.map((problem) => problem.centres));

  return {
    id: input.proposal.id,
    title: input.proposal.title,
    summary: input.proposal.summary,
    category: input.proposal.category,
    linkedProblemIds: input.linkedProblems.map((problem) => problem.id),
    linkedProblems: input.linkedProblems,
    fullDemand: input.fullDemand,
    minimumViableDemand: input.minimumViableDemand,
    targetPopulation: input.proposal.targetPopulation,
    problemDefinition: input.proposal.problemDefinition,
    currentSituation: input.proposal.currentSituation,
    competentAuthority: input.proposal.competentAuthority,
    implementationLevel: input.proposal.implementationLevel,
    timeframe: input.proposal.timeframe,
    costModelType: "zero_or_regulatory_cost" as CostModelType,
    readiness:
      input.readiness ??
      defaultReadiness(
        input.proposal.readinessStatus,
        input.proposal.ballotEligibilityStatus,
        prevalence,
      ),
    cost: input.cost,
    result: input.result,
  };
}

function mapReadiness(
  row: typeof proposalReadiness.$inferSelect,
): ProposalReadinessReadModel {
  const completeFields = Array.isArray(row.completeFields)
    ? row.completeFields.map(String)
    : [];
  const missingFields = Array.isArray(row.missingFields)
    ? row.missingFields.map(String)
    : [];

  return {
    completeFields,
    missingFields,
    antiVaguenessWarning: row.antiVaguenessWarning,
    antiVaguenessReason: row.antiVaguenessReason,
    linkedProblemPrevalenceCentres: row.linkedProblemPrevalenceCentres,
    readinessStatus: row.isReady ? "ready" : "incomplete",
    ballotEligibilityStatus: row.isBallotEligible ? "eligible" : "incomplete",
    isReady: row.isReady,
    isBallotEligible: row.isBallotEligible,
  };
}

function mapCost(row: typeof proposalCosts.$inferSelect): ProposalCostReadModel {
  const firstYear = Number(row.estimatedFirstYearCostEur);

  return {
    estimatedAnnualCostEur: Number(row.estimatedAnnualCostEur),
    estimatedOneOffCostEur: Number(row.estimatedOneOffCostEur),
    estimatedFirstYearCostEur: firstYear,
    estimatedRecurringYearlyCostEur: Number(row.estimatedRecurringYearlyCostEur),
    realism: classifyCostRealism(firstYear),
  };
}

function defaultReadiness(
  readinessStatus: string,
  ballotEligibilityStatus: string,
  prevalence: number,
): ProposalReadinessReadModel {
  return {
    completeFields: [],
    missingFields: ["readiness pendent de calcular"],
    antiVaguenessWarning: false,
    antiVaguenessReason: null,
    linkedProblemPrevalenceCentres: prevalence,
    readinessStatus:
      readinessStatus === "ready" || readinessStatus === "blocked"
        ? readinessStatus
        : "incomplete",
    ballotEligibilityStatus:
      ballotEligibilityStatus === "eligible" ||
      ballotEligibilityStatus === "low_problem_prevalence" ||
      ballotEligibilityStatus === "merged" ||
      ballotEligibilityStatus === "admin_blocked" ||
      ballotEligibilityStatus === "out_of_scope"
        ? ballotEligibilityStatus
        : "incomplete",
    isReady: readinessStatus === "ready",
    isBallotEligible: ballotEligibilityStatus === "eligible",
  };
}

function zeroCost(): ProposalCostReadModel {
  return {
    estimatedAnnualCostEur: 0,
    estimatedOneOffCostEur: 0,
    estimatedFirstYearCostEur: 0,
    estimatedRecurringYearlyCostEur: 0,
    realism: "cost_zero",
  };
}

function emptyResult(): ProposalResultReadModel {
  const consensusTier: ConsensusTier = "insufficient_data";
  const mandateStrength: MandateStrength = "exploratory_signal";
  return {
    totalPoints: 0,
    activeVoters: 0,
    votersFundingProposal: 0,
    reach: 0,
    percentAvailablePoints: 0,
    pointsPerEuro: null,
    consensusTier,
    mandateStrength,
    dimensions: [],
  };
}

function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}
