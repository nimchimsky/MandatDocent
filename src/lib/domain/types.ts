export type EvidenceLevel =
  | "L1_reported"
  | "L2_confirmed_centre"
  | "L3_territorial_pattern"
  | "L4_systemic"
  | "L5_documented";

export type ConsensusTier =
  | "broad_consensus"
  | "broad_but_biased"
  | "factional"
  | "insufficient_data";

export type MandateStrength =
  | "exploratory_signal"
  | "sectorial_mandate"
  | "territorial_mandate"
  | "broad_professional_mandate"
  | "system_priority";

export type ProfessionalProfile =
  | "primary_teacher"
  | "secondary_teacher"
  | "fp_teacher"
  | "special_regime_teacher"
  | "adult_education_teacher"
  | "orientation_professional"
  | "social_educator"
  | "tis"
  | "tei"
  | "vetllador"
  | "support_staff"
  | "administration_services"
  | "other_education_staff";

export type StageStratum =
  | "primary"
  | "secondary"
  | "fp"
  | "special_regime"
  | "adults"
  | "support_or_other";

export type ProfileGroup =
  | "docent"
  | "orientation"
  | "educational_support"
  | "social_education"
  | "administration_services"
  | "other";

export type CostModelType =
  | "zero_or_regulatory_cost"
  | "fixed_total_cost"
  | "per_centre"
  | "per_student"
  | "per_group"
  | "per_professional_fte"
  | "per_hour"
  | "per_square_meter"
  | "per_unit_or_item"
  | "mixed_model";

export type BallotEligibilityStatus =
  | "eligible"
  | "incomplete"
  | "low_problem_prevalence"
  | "merged"
  | "admin_blocked"
  | "out_of_scope";

export type ReadinessStatus = "incomplete" | "ready" | "blocked";

export type AgreementDimension = "stage" | "territory" | "profile";

export type AgreementStratum = {
  stratumId: string;
  label: string;
  activeVoters: number;
  votersFundingProposal: number;
};

export type AgreementDimensionResult = {
  dimension: AgreementDimension;
  status: "ok" | "insufficient_data";
  minReach: number | null;
  maxReach: number | null;
  evennessRatio: number | null;
  strata: Array<
    AgreementStratum & {
      reach: number;
      qualifies: boolean;
      publicLabel: string;
    }
  >;
};

export type ActionResult<T> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
