CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE phase AS ENUM ('problems','proposals','deliberation','consolidation','budget_vote','final_report','tracking');
CREATE TYPE phase_status AS ENUM ('closed','open','completed');
CREATE TYPE role AS ENUM ('participant','synthesiser','admin','superadmin');
CREATE TYPE professional_profile AS ENUM ('primary_teacher','secondary_teacher','fp_teacher','special_regime_teacher','adult_education_teacher','orientation_professional','social_educator','tis','tei','vetllador','support_staff','administration_services','other_education_staff');
CREATE TYPE stage_scope AS ENUM ('primary','secondary','both');
CREATE TYPE territorial_scope AS ENUM ('centre','comarca','servei','catalunya');
CREATE TYPE ownership AS ENUM ('public','concertat','privat','unknown');
CREATE TYPE evidence_level AS ENUM ('L1_reported','L2_confirmed_centre','L3_territorial_pattern','L4_systemic','L5_documented');
CREATE TYPE lifecycle_status AS ENUM ('draft','submitted','under_review','deliberation','consolidated','finalist','archived','merged');
CREATE TYPE readiness_status AS ENUM ('incomplete','ready','blocked');
CREATE TYPE ballot_eligibility_status AS ENUM ('eligible','incomplete','low_problem_prevalence','merged','admin_blocked','out_of_scope');
CREATE TYPE cost_model_type AS ENUM ('zero_or_regulatory_cost','fixed_total_cost','per_centre','per_student','per_group','per_professional_fte','per_hour','per_square_meter','per_unit_or_item','mixed_model');
CREATE TYPE challenge_type AS ENUM ('cost_underestimated','wrong_authority','worsens_equity','creates_bureaucracy','too_vague_to_negotiate','cheaper_version_exists','unintended_consequence','legally_difficult','department_counterargument');
CREATE TYPE voting_round_status AS ENUM ('draft','open','closed','published');
CREATE TYPE vote_status AS ENUM ('draft','submitted');
CREATE TYPE government_response_status AS ENUM ('accepted','partially_accepted','rejected_with_reason','no_response','implemented_with_evidence','broken_promise');

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text,
  image text,
  email_domain text NOT NULL,
  professional_profile professional_profile,
  primary_centre_id uuid,
  onboarding_completed_at timestamptz,
  privacy_acknowledged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role role NOT NULL,
  scope_type text,
  scope_id uuid,
  granted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role, scope_type, scope_id)
);

CREATE TABLE user_profile_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  previous_profile professional_profile,
  new_profile professional_profile,
  previous_centre_id uuid,
  new_centre_id uuid,
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE educational_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE comarques (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  service_id uuid NOT NULL REFERENCES educational_services(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE centres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL UNIQUE,
  source_code text NOT NULL,
  name text NOT NULL,
  municipality text NOT NULL,
  comarca_id uuid NOT NULL REFERENCES comarques(id),
  service_id uuid NOT NULL REFERENCES educational_services(id),
  ownership ownership NOT NULL DEFAULT 'unknown',
  address text,
  postal_code text,
  latitude numeric,
  longitude numeric,
  source_updated_at timestamptz,
  manual_correction_note text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE process_cycles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  scope_label text,
  decision_window_date date,
  decision_window_label text,
  methodology_version_id uuid,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE methodology_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version_label text NOT NULL,
  content_md text NOT NULL,
  content_hash text NOT NULL,
  guarantor_name text,
  guarantor_url text,
  locked_at timestamptz,
  created_by uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE phases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_cycle_id uuid NOT NULL REFERENCES process_cycles(id) ON DELETE CASCADE,
  phase phase NOT NULL,
  status phase_status NOT NULL DEFAULT 'closed',
  opened_at timestamptz,
  closed_at timestamptz,
  opened_by uuid REFERENCES users(id),
  closed_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(process_cycle_id, phase)
);

CREATE TABLE phase_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_cycle_id uuid NOT NULL REFERENCES process_cycles(id) ON DELETE CASCADE,
  phase phase NOT NULL,
  from_status phase_status,
  to_status phase_status NOT NULL,
  event_type text NOT NULL,
  public_reason text,
  private_note text,
  actor_id uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE problems (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_cycle_id uuid NOT NULL REFERENCES process_cycles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text,
  stage_scope stage_scope NOT NULL,
  perceived_scope territorial_scope NOT NULL,
  created_by uuid NOT NULL REFERENCES users(id),
  centre_id uuid NOT NULL REFERENCES centres(id),
  documented_evidence text,
  documented_evidence_verified_at timestamptz,
  distribution_evidence_level evidence_level,
  evidence_level evidence_level,
  prevalence_centres_count integer NOT NULL DEFAULT 0,
  prevalence_comarques_count integer NOT NULL DEFAULT 0,
  prevalence_services_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE problem_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  centre_id uuid NOT NULL REFERENCES centres(id),
  comarca_id uuid NOT NULL REFERENCES comarques(id),
  service_id uuid NOT NULL REFERENCES educational_services(id),
  professional_profile professional_profile NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, problem_id)
);

CREATE TABLE proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_cycle_id uuid NOT NULL REFERENCES process_cycles(id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text NOT NULL,
  category text NOT NULL,
  stage_scope stage_scope NOT NULL,
  territorial_scope territorial_scope NOT NULL,
  target_population text NOT NULL,
  problem_definition text NOT NULL,
  current_situation text NOT NULL,
  implementation_level text NOT NULL,
  competent_authority text NOT NULL,
  timeframe text NOT NULL,
  dependencies text,
  legal_changes_required text,
  risks text,
  mitigation text,
  author_id uuid NOT NULL REFERENCES users(id),
  author_centre_id uuid NOT NULL REFERENCES centres(id),
  lifecycle_status lifecycle_status NOT NULL DEFAULT 'draft',
  readiness_status readiness_status NOT NULL DEFAULT 'incomplete',
  ballot_eligibility_status ballot_eligibility_status NOT NULL DEFAULT 'incomplete',
  merged_into_proposal_id uuid,
  is_example boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE proposal_problems (
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  problem_id uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(proposal_id, problem_id)
);

CREATE TABLE proposal_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  snapshot jsonb NOT NULL,
  created_by uuid NOT NULL REFERENCES users(id),
  change_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE proposal_demand_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  tier_type text NOT NULL,
  measure text NOT NULL,
  practical_change text NOT NULL,
  implementer text NOT NULL,
  beneficiaries text NOT NULL,
  one_off_or_recurring text NOT NULL,
  minimum_not_applicable_reason text,
  cost_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(proposal_id, tier_type)
);

CREATE TABLE proposal_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  demand_tier_id uuid,
  cost_model_type cost_model_type NOT NULL,
  estimated_annual_cost_eur numeric NOT NULL,
  estimated_one_off_cost_eur numeric NOT NULL,
  estimated_first_year_cost_eur numeric NOT NULL,
  estimated_recurring_yearly_cost_eur numeric NOT NULL,
  uncertainty_level text NOT NULL,
  calculation_mode text NOT NULL,
  parameters jsonb NOT NULL,
  calculation_notes text NOT NULL,
  hidden_cost_note text,
  created_by uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cost_assumptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  label_ca text NOT NULL,
  unit text NOT NULL,
  current_version_id uuid,
  locked boolean NOT NULL DEFAULT false,
  source_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE cost_assumption_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assumption_id uuid NOT NULL REFERENCES cost_assumptions(id) ON DELETE CASCADE,
  value_eur numeric NOT NULL,
  value_json jsonb,
  version_number integer NOT NULL,
  effective_from date NOT NULL,
  edited_by uuid NOT NULL REFERENCES users(id),
  edit_note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE proposal_cost_assumption_versions (
  proposal_cost_id uuid NOT NULL REFERENCES proposal_costs(id) ON DELETE CASCADE,
  cost_assumption_version_id uuid NOT NULL REFERENCES cost_assumption_versions(id) ON DELETE RESTRICT,
  PRIMARY KEY(proposal_cost_id, cost_assumption_version_id)
);

CREATE TABLE proposal_impact (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL UNIQUE REFERENCES proposals(id) ON DELETE CASCADE,
  education_quality integer NOT NULL CHECK(education_quality BETWEEN 1 AND 5),
  equity integer NOT NULL CHECK(equity BETWEEN 1 AND 5),
  teacher_workload integer NOT NULL CHECK(teacher_workload BETWEEN 1 AND 5),
  inclusion integer NOT NULL CHECK(inclusion BETWEEN 1 AND 5),
  student_wellbeing integer NOT NULL CHECK(student_wellbeing BETWEEN 1 AND 5),
  implementation_difficulty integer NOT NULL CHECK(implementation_difficulty BETWEEN 1 AND 5),
  expected_impact_text text NOT NULL,
  monitoring_indicator text NOT NULL,
  evaluation_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE proposal_readiness (
  proposal_id uuid PRIMARY KEY REFERENCES proposals(id) ON DELETE CASCADE,
  missing_fields jsonb NOT NULL,
  complete_fields jsonb NOT NULL,
  anti_vagueness_warning boolean NOT NULL,
  anti_vagueness_reason text,
  linked_problem_prevalence_centres integer NOT NULL,
  is_ready boolean NOT NULL,
  is_ballot_eligible boolean NOT NULL,
  computed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE proposal_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_type challenge_type NOT NULL,
  body text NOT NULL,
  author_response text,
  status text NOT NULL DEFAULT 'visible',
  hidden_by uuid REFERENCES users(id),
  hidden_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, proposal_id, challenge_type)
);

CREATE TABLE proposal_merges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_proposal_id uuid NOT NULL REFERENCES proposals(id),
  target_proposal_id uuid NOT NULL REFERENCES proposals(id),
  proposed_by uuid NOT NULL REFERENCES users(id),
  approved_by uuid REFERENCES users(id),
  status text NOT NULL DEFAULT 'proposed',
  public_rationale text NOT NULL,
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);

CREATE TABLE voting_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_cycle_id uuid NOT NULL REFERENCES process_cycles(id) ON DELETE CASCADE,
  title text NOT NULL,
  status voting_round_status NOT NULL DEFAULT 'draft',
  opened_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ballot_proposals (
  voting_round_id uuid NOT NULL REFERENCES voting_rounds(id) ON DELETE CASCADE,
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  added_by uuid NOT NULL REFERENCES users(id),
  added_reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(voting_round_id, proposal_id)
);

CREATE TABLE votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voting_round_id uuid NOT NULL REFERENCES voting_rounds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status vote_status NOT NULL DEFAULT 'draft',
  submitted_at timestamptz,
  voter_centre_id uuid NOT NULL REFERENCES centres(id),
  voter_comarca_id uuid NOT NULL REFERENCES comarques(id),
  voter_service_id uuid NOT NULL REFERENCES educational_services(id),
  voter_professional_profile professional_profile NOT NULL,
  voter_stage_group text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(voting_round_id, user_id)
);

CREATE TABLE vote_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vote_id uuid NOT NULL REFERENCES votes(id) ON DELETE CASCADE,
  proposal_id uuid NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  points integer NOT NULL CHECK(points >= 0 AND points <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(vote_id, proposal_id)
);

CREATE TABLE final_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  process_cycle_id uuid NOT NULL REFERENCES process_cycles(id),
  methodology_version_id uuid NOT NULL REFERENCES methodology_versions(id),
  title text NOT NULL,
  content_html text NOT NULL,
  content_hash text NOT NULL,
  generated_by uuid NOT NULL REFERENCES users(id),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE mandate_demand_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  final_report_id uuid NOT NULL REFERENCES final_reports(id),
  proposal_id uuid NOT NULL REFERENCES proposals(id),
  status government_response_status NOT NULL DEFAULT 'no_response',
  response_text text,
  evidence_url text,
  updated_by uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE moderation_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES users(id),
  action_type text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  public_reason text,
  private_note text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  import_type text NOT NULL,
  source_url text NOT NULL,
  source_dataset_id text,
  status text NOT NULL,
  rows_seen integer NOT NULL DEFAULT 0,
  rows_inserted integer NOT NULL DEFAULT 0,
  rows_updated integer NOT NULL DEFAULT 0,
  error_message text,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  run_by uuid REFERENCES users(id)
);

CREATE OR REPLACE FUNCTION enforce_vote_total_points()
RETURNS trigger AS $$
BEGIN
  IF (
    SELECT COALESCE(SUM(points), 0)
    FROM vote_allocations
    WHERE vote_id = NEW.vote_id
  ) > 100 THEN
    RAISE EXCEPTION 'Vote allocations exceed 100 points';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER vote_allocations_total_guard
AFTER INSERT OR UPDATE ON vote_allocations
FOR EACH ROW EXECUTE FUNCTION enforce_vote_total_points();

CREATE OR REPLACE FUNCTION enforce_submitted_vote_exactly_100()
RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'submitted' AND (
    SELECT COALESCE(SUM(points), 0)
    FROM vote_allocations
    WHERE vote_id = NEW.id
  ) <> 100 THEN
    RAISE EXCEPTION 'Submitted vote must allocate exactly 100 points';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER submitted_vote_total_guard
BEFORE UPDATE OF status ON votes
FOR EACH ROW EXECUTE FUNCTION enforce_submitted_vote_exactly_100();

CREATE OR REPLACE FUNCTION enforce_ballot_proposal_eligible()
RETURNS trigger AS $$
BEGIN
  IF (
    SELECT ballot_eligibility_status
    FROM proposals
    WHERE id = NEW.proposal_id
  ) <> 'eligible' THEN
    RAISE EXCEPTION 'Proposal is not ballot eligible';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ballot_proposal_eligibility_guard
BEFORE INSERT OR UPDATE ON ballot_proposals
FOR EACH ROW EXECUTE FUNCTION enforce_ballot_proposal_eligible();

CREATE INDEX users_email_idx ON users(email);
CREATE INDEX centres_source_code_idx ON centres(source_code);
CREATE INDEX centres_service_comarca_idx ON centres(service_id, comarca_id);
CREATE INDEX problems_cycle_evidence_idx ON problems(process_cycle_id, evidence_level);
CREATE INDEX problem_confirmations_problem_centre_idx ON problem_confirmations(problem_id, centre_id);
CREATE INDEX proposals_cycle_status_idx ON proposals(process_cycle_id, lifecycle_status);
CREATE INDEX proposals_category_stage_authority_idx ON proposals(category, stage_scope, competent_authority);
CREATE INDEX proposal_challenges_proposal_type_idx ON proposal_challenges(proposal_id, challenge_type);
CREATE INDEX votes_round_status_idx ON votes(voting_round_id, status);
CREATE INDEX vote_allocations_proposal_idx ON vote_allocations(proposal_id);
CREATE INDEX moderation_logs_entity_idx ON moderation_logs(entity_type, entity_id);
CREATE INDEX cost_assumptions_key_idx ON cost_assumptions(key);
