import {
  check,
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
};

export const phaseEnum = pgEnum("phase", [
  "problems",
  "proposals",
  "deliberation",
  "consolidation",
  "budget_vote",
  "final_report",
  "tracking",
]);
export const phaseStatusEnum = pgEnum("phase_status", ["closed", "open", "completed"]);
export const roleEnum = pgEnum("role", [
  "participant",
  "synthesiser",
  "admin",
  "superadmin",
]);
export const professionalProfileEnum = pgEnum("professional_profile", [
  "primary_teacher",
  "secondary_teacher",
  "fp_teacher",
  "special_regime_teacher",
  "adult_education_teacher",
  "orientation_professional",
  "social_educator",
  "tis",
  "tei",
  "vetllador",
  "support_staff",
  "administration_services",
  "other_education_staff",
]);
export const stageScopeEnum = pgEnum("stage_scope", ["primary", "secondary", "both"]);
export const territorialScopeEnum = pgEnum("territorial_scope", [
  "centre",
  "comarca",
  "servei",
  "catalunya",
]);
export const ownershipEnum = pgEnum("ownership", [
  "public",
  "concertat",
  "privat",
  "unknown",
]);
export const evidenceLevelEnum = pgEnum("evidence_level", [
  "L1_reported",
  "L2_confirmed_centre",
  "L3_territorial_pattern",
  "L4_systemic",
  "L5_documented",
]);
export const lifecycleStatusEnum = pgEnum("lifecycle_status", [
  "draft",
  "submitted",
  "under_review",
  "deliberation",
  "consolidated",
  "finalist",
  "archived",
  "merged",
]);
export const readinessStatusEnum = pgEnum("readiness_status", [
  "incomplete",
  "ready",
  "blocked",
]);
export const ballotEligibilityStatusEnum = pgEnum("ballot_eligibility_status", [
  "eligible",
  "incomplete",
  "low_problem_prevalence",
  "merged",
  "admin_blocked",
  "out_of_scope",
]);
export const costModelTypeEnum = pgEnum("cost_model_type", [
  "zero_or_regulatory_cost",
  "fixed_total_cost",
  "per_centre",
  "per_student",
  "per_group",
  "per_professional_fte",
  "per_hour",
  "per_square_meter",
  "per_unit_or_item",
  "mixed_model",
]);
export const challengeTypeEnum = pgEnum("challenge_type", [
  "cost_underestimated",
  "wrong_authority",
  "worsens_equity",
  "creates_bureaucracy",
  "too_vague_to_negotiate",
  "cheaper_version_exists",
  "unintended_consequence",
  "legally_difficult",
  "department_counterargument",
]);
export const votingRoundStatusEnum = pgEnum("voting_round_status", [
  "draft",
  "open",
  "closed",
  "published",
]);
export const voteStatusEnum = pgEnum("vote_status", ["draft", "submitted"]);
export const governmentResponseStatusEnum = pgEnum("government_response_status", [
  "accepted",
  "partially_accepted",
  "rejected_with_reason",
  "no_response",
  "implemented_with_evidence",
  "broken_promise",
]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  image: text("image"),
  emailDomain: text("email_domain").notNull(),
  professionalProfile: professionalProfileEnum("professional_profile"),
  primaryCentreId: uuid("primary_centre_id"),
  onboardingCompletedAt: timestamp("onboarding_completed_at", {
    withTimezone: true,
  }),
  privacyAcknowledgedAt: timestamp("privacy_acknowledged_at", {
    withTimezone: true,
  }),
  ...timestamps,
});

export const userRoles = pgTable(
  "user_roles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: roleEnum("role").notNull(),
    scopeType: text("scope_type"),
    scopeId: uuid("scope_id"),
    grantedBy: uuid("granted_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [unique().on(table.userId, table.role, table.scopeType, table.scopeId)],
);

export const userProfileHistory = pgTable("user_profile_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  previousProfile: professionalProfileEnum("previous_profile"),
  newProfile: professionalProfileEnum("new_profile"),
  previousCentreId: uuid("previous_centre_id"),
  newCentreId: uuid("new_centre_id"),
  changedAt: timestamp("changed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const educationalServices = pgTable("educational_services", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  ...timestamps,
});

export const comarques = pgTable("comarques", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  serviceId: uuid("service_id")
    .notNull()
    .references(() => educationalServices.id),
  ...timestamps,
});

export const centres = pgTable("centres", {
  id: uuid("id").primaryKey().defaultRandom(),
  sourceId: text("source_id").notNull().unique(),
  sourceCode: text("source_code").notNull(),
  name: text("name").notNull(),
  municipality: text("municipality").notNull(),
  comarcaId: uuid("comarca_id")
    .notNull()
    .references(() => comarques.id),
  serviceId: uuid("service_id")
    .notNull()
    .references(() => educationalServices.id),
  ownership: ownershipEnum("ownership").notNull().default("unknown"),
  address: text("address"),
  postalCode: text("postal_code"),
  latitude: numeric("latitude"),
  longitude: numeric("longitude"),
  sourceUpdatedAt: timestamp("source_updated_at", { withTimezone: true }),
  manualCorrectionNote: text("manual_correction_note"),
  isActive: boolean("is_active").notNull().default(true),
  ...timestamps,
});

export const processCycles = pgTable("process_cycles", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  scopeLabel: text("scope_label"),
  decisionWindowDate: date("decision_window_date"),
  decisionWindowLabel: text("decision_window_label"),
  methodologyVersionId: uuid("methodology_version_id"),
  isActive: boolean("is_active").notNull().default(false),
  ...timestamps,
});

export const phaseEvents = pgTable("phase_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  processCycleId: uuid("process_cycle_id")
    .notNull()
    .references(() => processCycles.id, { onDelete: "cascade" }),
  phase: phaseEnum("phase").notNull(),
  fromStatus: phaseStatusEnum("from_status"),
  toStatus: phaseStatusEnum("to_status").notNull(),
  eventType: text("event_type").notNull(),
  publicReason: text("public_reason"),
  privateNote: text("private_note"),
  actorId: uuid("actor_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const methodologyVersions = pgTable("methodology_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  versionLabel: text("version_label").notNull(),
  contentMd: text("content_md").notNull(),
  contentHash: text("content_hash").notNull(),
  guarantorName: text("guarantor_name"),
  guarantorUrl: text("guarantor_url"),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const phases = pgTable(
  "phases",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    processCycleId: uuid("process_cycle_id")
      .notNull()
      .references(() => processCycles.id, { onDelete: "cascade" }),
    phase: phaseEnum("phase").notNull(),
    status: phaseStatusEnum("status").notNull().default("closed"),
    openedAt: timestamp("opened_at", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    openedBy: uuid("opened_by").references(() => users.id),
    closedBy: uuid("closed_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [unique().on(table.processCycleId, table.phase)],
);

export const problems = pgTable("problems", {
  id: uuid("id").primaryKey().defaultRandom(),
  processCycleId: uuid("process_cycle_id")
    .notNull()
    .references(() => processCycles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category"),
  stageScope: stageScopeEnum("stage_scope").notNull(),
  perceivedScope: territorialScopeEnum("perceived_scope").notNull(),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  centreId: uuid("centre_id").notNull().references(() => centres.id),
  documentedEvidence: text("documented_evidence"),
  documentedEvidenceVerifiedAt: timestamp("documented_evidence_verified_at", {
    withTimezone: true,
  }),
  distributionEvidenceLevel: evidenceLevelEnum("distribution_evidence_level"),
  evidenceLevel: evidenceLevelEnum("evidence_level"),
  prevalenceCentresCount: integer("prevalence_centres_count").notNull().default(0),
  prevalenceComarquesCount: integer("prevalence_comarques_count").notNull().default(0),
  prevalenceServicesCount: integer("prevalence_services_count").notNull().default(0),
  status: text("status").notNull().default("active"),
  ...timestamps,
});

export const problemConfirmations = pgTable(
  "problem_confirmations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    centreId: uuid("centre_id").notNull().references(() => centres.id),
    comarcaId: uuid("comarca_id").notNull().references(() => comarques.id),
    serviceId: uuid("service_id").notNull().references(() => educationalServices.id),
    professionalProfile: professionalProfileEnum("professional_profile").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [unique().on(table.userId, table.problemId)],
);

export const proposalVersions = pgTable("proposal_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  proposalId: uuid("proposal_id")
    .notNull()
    .references(() => proposals.id, { onDelete: "cascade" }),
  versionNumber: integer("version_number").notNull(),
  snapshot: jsonb("snapshot").notNull(),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  changeNote: text("change_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const proposals = pgTable("proposals", {
  id: uuid("id").primaryKey().defaultRandom(),
  processCycleId: uuid("process_cycle_id")
    .notNull()
    .references(() => processCycles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  category: text("category").notNull(),
  stageScope: stageScopeEnum("stage_scope").notNull(),
  territorialScope: territorialScopeEnum("territorial_scope").notNull(),
  targetPopulation: text("target_population").notNull(),
  problemDefinition: text("problem_definition").notNull(),
  currentSituation: text("current_situation").notNull(),
  implementationLevel: text("implementation_level").notNull(),
  competentAuthority: text("competent_authority").notNull(),
  timeframe: text("timeframe").notNull(),
  dependencies: text("dependencies"),
  legalChangesRequired: text("legal_changes_required"),
  risks: text("risks"),
  mitigation: text("mitigation"),
  authorId: uuid("author_id").notNull().references(() => users.id),
  authorCentreId: uuid("author_centre_id").notNull().references(() => centres.id),
  lifecycleStatus: lifecycleStatusEnum("lifecycle_status").notNull().default("draft"),
  readinessStatus: readinessStatusEnum("readiness_status").notNull().default("incomplete"),
  ballotEligibilityStatus: ballotEligibilityStatusEnum("ballot_eligibility_status")
    .notNull()
    .default("incomplete"),
  mergedIntoProposalId: uuid("merged_into_proposal_id"),
  isExample: boolean("is_example").notNull().default(false),
  ...timestamps,
});

export const proposalProblems = pgTable(
  "proposal_problems",
  {
    proposalId: uuid("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.proposalId, table.problemId] })],
);

export const proposalDemandTiers = pgTable(
  "proposal_demand_tiers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proposalId: uuid("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    tierType: text("tier_type").notNull(),
    measure: text("measure").notNull(),
    practicalChange: text("practical_change").notNull(),
    implementer: text("implementer").notNull(),
    beneficiaries: text("beneficiaries").notNull(),
    oneOffOrRecurring: text("one_off_or_recurring").notNull(),
    minimumNotApplicableReason: text("minimum_not_applicable_reason"),
    costId: uuid("cost_id"),
    ...timestamps,
  },
  (table) => [unique().on(table.proposalId, table.tierType)],
);

export const proposalCosts = pgTable("proposal_costs", {
  id: uuid("id").primaryKey().defaultRandom(),
  proposalId: uuid("proposal_id")
    .notNull()
    .references(() => proposals.id, { onDelete: "cascade" }),
  demandTierId: uuid("demand_tier_id"),
  costModelType: costModelTypeEnum("cost_model_type").notNull(),
  estimatedAnnualCostEur: numeric("estimated_annual_cost_eur").notNull(),
  estimatedOneOffCostEur: numeric("estimated_one_off_cost_eur").notNull(),
  estimatedFirstYearCostEur: numeric("estimated_first_year_cost_eur").notNull(),
  estimatedRecurringYearlyCostEur: numeric("estimated_recurring_yearly_cost_eur")
    .notNull(),
  uncertaintyLevel: text("uncertainty_level").notNull(),
  calculationMode: text("calculation_mode").notNull(),
  parameters: jsonb("parameters").notNull(),
  calculationNotes: text("calculation_notes").notNull(),
  hiddenCostNote: text("hidden_cost_note"),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  ...timestamps,
});

export const costAssumptions = pgTable("cost_assumptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  labelCa: text("label_ca").notNull(),
  unit: text("unit").notNull(),
  currentVersionId: uuid("current_version_id"),
  locked: boolean("locked").notNull().default(false),
  sourceNote: text("source_note"),
  ...timestamps,
});

export const costAssumptionVersions = pgTable("cost_assumption_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  assumptionId: uuid("assumption_id")
    .notNull()
    .references(() => costAssumptions.id, { onDelete: "cascade" }),
  valueEur: numeric("value_eur").notNull(),
  valueJson: jsonb("value_json"),
  versionNumber: integer("version_number").notNull(),
  effectiveFrom: date("effective_from").notNull(),
  editedBy: uuid("edited_by").notNull().references(() => users.id),
  editNote: text("edit_note").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const proposalCostAssumptionVersions = pgTable(
  "proposal_cost_assumption_versions",
  {
    proposalCostId: uuid("proposal_cost_id")
      .notNull()
      .references(() => proposalCosts.id, { onDelete: "cascade" }),
    costAssumptionVersionId: uuid("cost_assumption_version_id")
      .notNull()
      .references(() => costAssumptionVersions.id, { onDelete: "restrict" }),
  },
  (table) => [
    primaryKey({
      columns: [table.proposalCostId, table.costAssumptionVersionId],
    }),
  ],
);

export const proposalImpact = pgTable(
  "proposal_impact",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proposalId: uuid("proposal_id")
      .notNull()
      .unique()
      .references(() => proposals.id, { onDelete: "cascade" }),
    educationQuality: integer("education_quality").notNull(),
    equity: integer("equity").notNull(),
    teacherWorkload: integer("teacher_workload").notNull(),
    inclusion: integer("inclusion").notNull(),
    studentWellbeing: integer("student_wellbeing").notNull(),
    implementationDifficulty: integer("implementation_difficulty").notNull(),
    expectedImpactText: text("expected_impact_text").notNull(),
    monitoringIndicator: text("monitoring_indicator").notNull(),
    evaluationNotes: text("evaluation_notes"),
    ...timestamps,
  },
  (table) => [
    check("proposal_impact_education_quality_check", sql`${table.educationQuality} BETWEEN 1 AND 5`),
    check("proposal_impact_equity_check", sql`${table.equity} BETWEEN 1 AND 5`),
    check("proposal_impact_teacher_workload_check", sql`${table.teacherWorkload} BETWEEN 1 AND 5`),
    check("proposal_impact_inclusion_check", sql`${table.inclusion} BETWEEN 1 AND 5`),
    check("proposal_impact_student_wellbeing_check", sql`${table.studentWellbeing} BETWEEN 1 AND 5`),
    check("proposal_impact_difficulty_check", sql`${table.implementationDifficulty} BETWEEN 1 AND 5`),
  ],
);

export const proposalReadiness = pgTable("proposal_readiness", {
  proposalId: uuid("proposal_id")
    .primaryKey()
    .references(() => proposals.id, { onDelete: "cascade" }),
  missingFields: jsonb("missing_fields").notNull(),
  completeFields: jsonb("complete_fields").notNull(),
  antiVaguenessWarning: boolean("anti_vagueness_warning").notNull(),
  antiVaguenessReason: text("anti_vagueness_reason"),
  linkedProblemPrevalenceCentres: integer("linked_problem_prevalence_centres")
    .notNull(),
  isReady: boolean("is_ready").notNull(),
  isBallotEligible: boolean("is_ballot_eligible").notNull(),
  computedAt: timestamp("computed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const proposalChallenges = pgTable(
  "proposal_challenges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    proposalId: uuid("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    challengeType: challengeTypeEnum("challenge_type").notNull(),
    body: text("body").notNull(),
    authorResponse: text("author_response"),
    status: text("status").notNull().default("visible"),
    hiddenBy: uuid("hidden_by").references(() => users.id),
    hiddenReason: text("hidden_reason"),
    ...timestamps,
  },
  (table) => [unique().on(table.userId, table.proposalId, table.challengeType)],
);

export const proposalMerges = pgTable("proposal_merges", {
  id: uuid("id").primaryKey().defaultRandom(),
  sourceProposalId: uuid("source_proposal_id").notNull().references(() => proposals.id),
  targetProposalId: uuid("target_proposal_id").notNull().references(() => proposals.id),
  proposedBy: uuid("proposed_by").notNull().references(() => users.id),
  approvedBy: uuid("approved_by").references(() => users.id),
  status: text("status").notNull().default("proposed"),
  publicRationale: text("public_rationale").notNull(),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
});

export const votingRounds = pgTable("voting_rounds", {
  id: uuid("id").primaryKey().defaultRandom(),
  processCycleId: uuid("process_cycle_id")
    .notNull()
    .references(() => processCycles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  status: votingRoundStatusEnum("status").notNull().default("draft"),
  openedAt: timestamp("opened_at", { withTimezone: true }),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const ballotProposals = pgTable(
  "ballot_proposals",
  {
    votingRoundId: uuid("voting_round_id")
      .notNull()
      .references(() => votingRounds.id, { onDelete: "cascade" }),
    proposalId: uuid("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    addedBy: uuid("added_by").notNull().references(() => users.id),
    addedReason: text("added_reason").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.votingRoundId, table.proposalId] })],
);

export const votes = pgTable(
  "votes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    votingRoundId: uuid("voting_round_id")
      .notNull()
      .references(() => votingRounds.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: voteStatusEnum("status").notNull().default("draft"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    voterCentreId: uuid("voter_centre_id").notNull().references(() => centres.id),
    voterComarcaId: uuid("voter_comarca_id").notNull().references(() => comarques.id),
    voterServiceId: uuid("voter_service_id")
      .notNull()
      .references(() => educationalServices.id),
    voterProfessionalProfile: professionalProfileEnum(
      "voter_professional_profile",
    ).notNull(),
    voterStageGroup: text("voter_stage_group").notNull(),
    ...timestamps,
  },
  (table) => [unique().on(table.votingRoundId, table.userId)],
);

export const voteAllocations = pgTable(
  "vote_allocations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    voteId: uuid("vote_id")
      .notNull()
      .references(() => votes.id, { onDelete: "cascade" }),
    proposalId: uuid("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    points: integer("points").notNull(),
    ...timestamps,
  },
  (table) => [
    unique().on(table.voteId, table.proposalId),
    check("vote_allocations_points_check", sql`${table.points} >= 0 AND ${table.points} <= 40`),
  ],
);

export const finalReports = pgTable("final_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  processCycleId: uuid("process_cycle_id").notNull().references(() => processCycles.id),
  methodologyVersionId: uuid("methodology_version_id")
    .notNull()
    .references(() => methodologyVersions.id),
  title: text("title").notNull(),
  contentHtml: text("content_html").notNull(),
  contentHash: text("content_hash").notNull(),
  generatedBy: uuid("generated_by").notNull().references(() => users.id),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const mandateDemandResponses = pgTable("mandate_demand_responses", {
  id: uuid("id").primaryKey().defaultRandom(),
  finalReportId: uuid("final_report_id").notNull().references(() => finalReports.id),
  proposalId: uuid("proposal_id").notNull().references(() => proposals.id),
  status: governmentResponseStatusEnum("status").notNull().default("no_response"),
  responseText: text("response_text"),
  evidenceUrl: text("evidence_url"),
  updatedBy: uuid("updated_by").notNull().references(() => users.id),
  ...timestamps,
});

export const moderationLogs = pgTable("moderation_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id").notNull().references(() => users.id),
  actionType: text("action_type").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  publicReason: text("public_reason"),
  privateNote: text("private_note"),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const imports = pgTable("imports", {
  id: uuid("id").primaryKey().defaultRandom(),
  importType: text("import_type").notNull(),
  sourceUrl: text("source_url").notNull(),
  sourceDatasetId: text("source_dataset_id"),
  status: text("status").notNull(),
  rowsSeen: integer("rows_seen").notNull().default(0),
  rowsInserted: integer("rows_inserted").notNull().default(0),
  rowsUpdated: integer("rows_updated").notNull().default(0),
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  runBy: uuid("run_by").references(() => users.id),
});
