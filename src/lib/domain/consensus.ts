import { evidenceRank } from "./evidence";
import type {
  AgreementDimension,
  AgreementDimensionResult,
  AgreementStratum,
  ConsensusTier,
  EvidenceLevel,
  MandateStrength,
  ProfessionalProfile,
  ProfileGroup,
  StageStratum,
} from "./types";

export type ConsensusThresholds = {
  overallReachBroad: number;
  agreementEvennessBroad: number;
  overallReachHighButBiased: number;
  minStratumVoters: number;
  minQualifiedStrata: number;
  systemPriorityReach: number;
  systemPriorityIntensity: number;
};

export const defaultConsensusThresholds: ConsensusThresholds = {
  overallReachBroad: 0.25,
  agreementEvennessBroad: 0.55,
  overallReachHighButBiased: 0.3,
  minStratumVoters: 5,
  minQualifiedStrata: 2,
  systemPriorityReach: 0.4,
  systemPriorityIntensity: 0.12,
};

export function profileToStageStratum(profile: ProfessionalProfile): StageStratum {
  if (profile === "primary_teacher") return "primary";
  if (profile === "secondary_teacher") return "secondary";
  if (profile === "fp_teacher") return "fp";
  if (profile === "special_regime_teacher") return "special_regime";
  if (profile === "adult_education_teacher") return "adults";
  return "support_or_other";
}

export function profileToGroup(profile: ProfessionalProfile): ProfileGroup {
  if (
    profile === "primary_teacher" ||
    profile === "secondary_teacher" ||
    profile === "fp_teacher" ||
    profile === "special_regime_teacher" ||
    profile === "adult_education_teacher"
  ) {
    return "docent";
  }

  if (profile === "orientation_professional") return "orientation";
  if (profile === "social_educator") return "social_education";
  if (
    profile === "tis" ||
    profile === "tei" ||
    profile === "vetllador" ||
    profile === "support_staff"
  ) {
    return "educational_support";
  }
  if (profile === "administration_services") return "administration_services";
  return "other";
}

export function computeAgreementDimension(
  dimension: AgreementDimension,
  strata: AgreementStratum[],
  thresholds: Pick<ConsensusThresholds, "minStratumVoters" | "minQualifiedStrata"> =
    defaultConsensusThresholds,
): AgreementDimensionResult {
  const rows = strata.map((stratum) => {
    const qualifies = stratum.activeVoters >= thresholds.minStratumVoters;
    const reach = stratum.activeVoters
      ? stratum.votersFundingProposal / stratum.activeVoters
      : 0;

    return {
      ...stratum,
      reach,
      qualifies,
      publicLabel: qualifies ? stratum.label : "dades insuficients",
    };
  });
  const qualified = rows.filter((row) => row.qualifies);

  if (qualified.length < thresholds.minQualifiedStrata) {
    return {
      dimension,
      status: "insufficient_data",
      minReach: null,
      maxReach: null,
      evennessRatio: null,
      strata: rows,
    };
  }

  const reaches = qualified.map((row) => row.reach);
  const minReach = Math.min(...reaches);
  const maxReach = Math.max(...reaches);
  const evennessRatio = maxReach === 0 ? 0 : minReach / maxReach;

  return {
    dimension,
    status: "ok",
    minReach,
    maxReach,
    evennessRatio,
    strata: rows,
  };
}

export function computeConsensusTier(input: {
  globalReach: number;
  dimensions: AgreementDimensionResult[];
  thresholds?: ConsensusThresholds;
}): ConsensusTier {
  const thresholds = input.thresholds ?? defaultConsensusThresholds;
  const qualified = input.dimensions.filter((dimension) => dimension.status === "ok");

  if (qualified.length < 2) {
    return "insufficient_data";
  }

  const allEven = qualified.every(
    (dimension) =>
      (dimension.evennessRatio ?? 0) >= thresholds.agreementEvennessBroad,
  );

  if (input.globalReach >= thresholds.overallReachBroad && allEven) {
    return "broad_consensus";
  }

  if (input.globalReach >= thresholds.overallReachHighButBiased) {
    return "broad_but_biased";
  }

  return "factional";
}

export function computeMandateStrength(input: {
  consensusTier: ConsensusTier;
  coverageLevel: "low" | "medium" | "high";
  problemDistributionEvidenceLevel: EvidenceLevel | null;
  costed: boolean;
  reach: number;
  intensityPercent: number;
  territoriesWithSupport: number;
  strongWithinOneStageOrProfile: boolean;
  thresholds?: ConsensusThresholds;
}): MandateStrength {
  const thresholds = input.thresholds ?? defaultConsensusThresholds;

  if (input.coverageLevel === "low") return "exploratory_signal";

  if (input.consensusTier === "factional") {
    return input.strongWithinOneStageOrProfile
      ? "sectorial_mandate"
      : "exploratory_signal";
  }

  if (input.consensusTier === "broad_but_biased") {
    return input.territoriesWithSupport >= 3
      ? "territorial_mandate"
      : "sectorial_mandate";
  }

  if (input.consensusTier === "broad_consensus") {
    if (
      evidenceRank(input.problemDistributionEvidenceLevel) >= 4 &&
      input.costed &&
      input.reach >= thresholds.systemPriorityReach &&
      input.intensityPercent >= thresholds.systemPriorityIntensity
    ) {
      return "system_priority";
    }

    return "broad_professional_mandate";
  }

  return "exploratory_signal";
}
