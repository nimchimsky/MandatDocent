import type { BallotEligibilityStatus, ReadinessStatus } from "./types";

export type ProposalReadinessInput = {
  title?: string | null;
  summary?: string | null;
  targetPopulation?: string | null;
  problemDefinition?: string | null;
  currentSituation?: string | null;
  fullDemand?: string | null;
  minimumViableDemand?: string | null;
  minimumNotApplicableReason?: string | null;
  competentAuthority?: string | null;
  implementationLevel?: string | null;
  timeframe?: string | null;
  costModelType?: string | null;
  impactIndicator?: string | null;
  linkedProblemPrevalenceCentres: number;
  minProblemPrevalenceCentres: number;
  lifecycleStatus?: string;
};

export type ProposalReadiness = {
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

const requiredFields: Array<[keyof ProposalReadinessInput, string]> = [
  ["title", "titol"],
  ["summary", "resum"],
  ["targetPopulation", "poblacio destinataria"],
  ["problemDefinition", "definicio del problema"],
  ["currentSituation", "situacio actual"],
  ["fullDemand", "demanda completa"],
  ["competentAuthority", "autoritat competent"],
  ["implementationLevel", "nivell d'implementacio"],
  ["timeframe", "calendari"],
  ["costModelType", "model de cost"],
  ["impactIndicator", "indicador de seguiment"],
];

export function computeProposalReadiness(
  input: ProposalReadinessInput,
): ProposalReadiness {
  const completeFields: string[] = [];
  const missingFields: string[] = [];

  for (const [key, label] of requiredFields) {
    const value = input[key];
    if (typeof value === "string" && value.trim().length > 0) {
      completeFields.push(label);
    } else {
      missingFields.push(label);
    }
  }

  if (
    input.minimumViableDemand?.trim() ||
    input.minimumNotApplicableReason?.trim()
  ) {
    completeFields.push("demanda minima viable");
  } else {
    missingFields.push("demanda minima viable");
  }

  const antiVaguenessReason = findAntiVaguenessReason(
    input.fullDemand ?? input.summary ?? "",
  );
  const prevalenceOk =
    input.linkedProblemPrevalenceCentres >= input.minProblemPrevalenceCentres;
  const isReady = missingFields.length === 0 && !antiVaguenessReason;
  const isBallotEligible = isReady && prevalenceOk;

  return {
    completeFields,
    missingFields,
    antiVaguenessWarning: Boolean(antiVaguenessReason),
    antiVaguenessReason,
    linkedProblemPrevalenceCentres: input.linkedProblemPrevalenceCentres,
    readinessStatus: isReady ? "ready" : "incomplete",
    ballotEligibilityStatus: isBallotEligible
      ? "eligible"
      : prevalenceOk
        ? "incomplete"
        : "low_problem_prevalence",
    isReady,
    isBallotEligible,
  };
}

function findAntiVaguenessReason(text: string): string | null {
  const lower = text.toLowerCase();
  const vagueSignals = ["millorar", "potenciar", "reforcar", "sensibilitzar"];
  const hasVagueSignal = vagueSignals.some((signal) => lower.includes(signal));
  const hasConcreteMechanism =
    lower.includes("hores") ||
    lower.includes("fte") ||
    lower.includes("termini") ||
    lower.includes("dotacio") ||
    lower.includes("protocol");

  if (hasVagueSignal && !hasConcreteMechanism) {
    return "La demanda sembla aspiracional; cal concretar mecanisme, implementador i canvi practic.";
  }

  return null;
}
