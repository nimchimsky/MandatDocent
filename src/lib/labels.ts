import type {
  BallotEligibilityStatus,
  ConsensusTier,
  EvidenceLevel,
  MandateStrength,
  ReadinessStatus,
} from "./domain/types";

export const evidenceLabels: Record<EvidenceLevel, string> = {
  L1_reported: "L1 reportat",
  L2_confirmed_centre: "L2 confirmat al centre",
  L3_territorial_pattern: "L3 patro territorial",
  L4_systemic: "L4 sistemic",
  L5_documented: "L5 documentat",
};

export const consensusLabels: Record<ConsensusTier, string> = {
  broad_consensus: "consens ampli",
  broad_but_biased: "ampli pero esbiaixat",
  factional: "faccional",
  insufficient_data: "dades insuficients",
};

export const mandateLabels: Record<MandateStrength, string> = {
  exploratory_signal: "senyal exploratori",
  sectorial_mandate: "mandat sectorial",
  territorial_mandate: "mandat territorial",
  broad_professional_mandate: "mandat professional ampli",
  system_priority: "prioritat de sistema",
};

export const readinessLabels: Record<ReadinessStatus, string> = {
  incomplete: "incompleta",
  ready: "preparada",
  blocked: "bloquejada",
};

export const eligibilityLabels: Record<BallotEligibilityStatus, string> = {
  eligible: "elegible",
  incomplete: "incompleta",
  low_problem_prevalence: "prevalenca insuficient",
  merged: "fusionada",
  admin_blocked: "bloqueig admin",
  out_of_scope: "fora d'abast",
};

export const governmentResponseLabels = {
  accepted: "acceptada",
  partially_accepted: "acceptada parcialment",
  rejected_with_reason: "rebutjada amb motiu",
  no_response: "sense resposta",
  implemented_with_evidence: "implementada amb evidencia",
  broken_promise: "promesa incomplerta",
} as const;

export function formatPercent(value: number): string {
  return new Intl.NumberFormat("ca-ES", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("ca-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}
