import type {
  AgreementDimensionResult,
  BallotEligibilityStatus,
  ConsensusTier,
  CostModelType,
  EvidenceLevel,
  MandateStrength,
  ReadinessStatus,
} from "./domain/types";

export type ProblemReadModel = {
  id: string;
  title: string;
  category: string;
  description: string;
  centres: number;
  comarques: number;
  services: number;
  profiles: number;
  evidenceLevel: EvidenceLevel | null;
  distributionEvidenceLevel: EvidenceLevel | null;
};

export type ProposalReadinessReadModel = {
  completeFields: string[];
  missingFields: string[];
  antiVaguenessWarning: boolean;
  antiVaguenessReason: string | null;
  linkedProblemPrevalenceCentres: number;
  readinessStatus: ReadinessStatus;
  ballotEligibilityStatus: BallotEligibilityStatus;
  isReady: boolean;
  isBallotEligible: boolean;
};

export type ProposalCostReadModel = {
  estimatedAnnualCostEur: number;
  estimatedOneOffCostEur: number;
  estimatedFirstYearCostEur: number;
  estimatedRecurringYearlyCostEur: number;
  realism: "cost_zero" | "low" | "medium" | "high" | "very_high";
};

export type ProposalResultReadModel = {
  totalPoints: number;
  activeVoters: number;
  votersFundingProposal: number;
  reach: number;
  percentAvailablePoints: number;
  pointsPerEuro: number | null;
  consensusTier: ConsensusTier;
  mandateStrength: MandateStrength;
  dimensions: AgreementDimensionResult[];
};

export type ProposalReadModel = {
  id: string;
  title: string;
  summary: string;
  category: string;
  linkedProblemIds: string[];
  linkedProblems: ProblemReadModel[];
  fullDemand: string;
  minimumViableDemand: string;
  targetPopulation: string;
  problemDefinition: string;
  currentSituation: string;
  competentAuthority: string;
  implementationLevel: string;
  timeframe: string;
  costModelType: CostModelType;
  readiness: ProposalReadinessReadModel;
  cost: ProposalCostReadModel;
  result: ProposalResultReadModel;
};

export type CentreReadModel = {
  id: string;
  name: string;
  municipality: string;
  comarca: string;
  service: string;
  ownership: string;
};

export type RepresentativityReadModel = {
  participants: number;
  representedCentres: number;
  scopedCentres: number;
  services: Array<{ label: string; participants: number; centres: number }>;
  weakSpots: string[];
};

export type ActiveCycleReadModel = {
  title: string;
  scopeLabel: string;
  phase: string;
  decisionWindow: string;
  methodologyLockedAt: string;
};

export type TrackingResponseReadModel = {
  proposal: ProposalReadModel;
  authority: string;
  status:
    | "accepted"
    | "partially_accepted"
    | "rejected_with_reason"
    | "no_response"
    | "implemented_with_evidence"
    | "broken_promise";
  updatedAt: string;
  response: string;
};

export type HomeReadModel = {
  activeCycle: ActiveCycleReadModel;
  problems: ProblemReadModel[];
  proposals: ProposalReadModel[];
  representativity: RepresentativityReadModel;
};
