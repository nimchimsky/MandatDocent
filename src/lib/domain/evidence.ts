import type { EvidenceLevel } from "./types";

export type ProblemEvidenceStats = {
  confirmations: number;
  maxConfirmationsInOneCentre: number;
  maxDistinctCentresInOneTerritory: number;
  distinctCentres: number;
  distinctComarques: number;
  distinctServices: number;
  distinctProfessionalProfiles: number;
  documentedEvidenceVerified: boolean;
};

export function computeDistributionEvidenceLevel(
  stats: ProblemEvidenceStats,
): Exclude<EvidenceLevel, "L5_documented"> | null {
  if (stats.confirmations < 1) {
    return null;
  }

  if (
    stats.distinctServices >= 2 &&
    stats.distinctProfessionalProfiles >= 2 &&
    stats.distinctCentres >= 5
  ) {
    return "L4_systemic";
  }

  if (stats.maxDistinctCentresInOneTerritory >= 3) {
    return "L3_territorial_pattern";
  }

  if (stats.maxConfirmationsInOneCentre >= 2) {
    return "L2_confirmed_centre";
  }

  return "L1_reported";
}

export function computeEvidenceLevel(
  stats: ProblemEvidenceStats,
): EvidenceLevel | null {
  const distributionLevel = computeDistributionEvidenceLevel(stats);

  if (distributionLevel && stats.documentedEvidenceVerified) {
    return "L5_documented";
  }

  return distributionLevel;
}

export function evidenceRank(level: EvidenceLevel | null): number {
  if (level === "L1_reported") return 1;
  if (level === "L2_confirmed_centre") return 2;
  if (level === "L3_territorial_pattern") return 3;
  if (level === "L4_systemic") return 4;
  if (level === "L5_documented") return 5;
  return 0;
}
