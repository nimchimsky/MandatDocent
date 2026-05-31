# 08 — Model de dades

## Principis

- La font canònica dels valors d’enum és `data/enums.json`. Les columnes marcades com a `enum` en aquest document hi han de correspondre exactament.
- UUID com a PK en entitats principals.
- `created_at` i `updated_at` arreu.
- Constraints DB per integritat crítica.
- Índexs per filtres públics i admin.
- Snapshots de dades de vot per preservar resultats històrics.
- Cap dada personal en taules públiques d’export/informe.

## Entitats principals

### `users`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| email | text | únic, minúscules |
| name | text nullable | no públic |
| image | text nullable | no públic |
| email_domain | text | derivat |
| professional_profile | enum nullable | onboarding |
| primary_centre_id | uuid nullable | FK centres |
| onboarding_completed_at | timestamp nullable |  |
| privacy_acknowledged_at | timestamp nullable |  |
| created_at | timestamp |  |
| updated_at | timestamp |  |

### `user_roles`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK users |
| role | enum | participant, synthesiser, admin, superadmin |
| scope_type | enum nullable | global, servei, comarca |
| scope_id | uuid nullable | servei/comarca |
| granted_by | uuid nullable | FK users |
| created_at | timestamp |  |

Unique recomanat: `(user_id, role, scope_type, scope_id)`.

### `user_profile_history`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK |
| previous_profile | enum nullable |  |
| new_profile | enum nullable |  |
| previous_centre_id | uuid nullable |  |
| new_centre_id | uuid nullable |  |
| changed_at | timestamp |  |

### `educational_services`

Serveis territorials educatius.

| Camp | Tipus |
|---|---|
| id | uuid |
| code | text unique |
| name | text |
| created_at | timestamp |
| updated_at | timestamp |

### `comarques`

| Camp | Tipus |
|---|---|
| id | uuid |
| code | text unique |
| name | text |
| service_id | uuid FK educational_services |
| created_at | timestamp |
| updated_at | timestamp |

### `centres`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| source_id | text | únic, del dataset |
| source_code | text | codi centre |
| name | text |  |
| municipality | text |  |
| comarca_id | uuid | FK |
| service_id | uuid | FK |
| ownership | enum | public, concertat, privat, unknown |
| address | text nullable |  |
| postal_code | text nullable |  |
| latitude | numeric nullable |  |
| longitude | numeric nullable |  |
| source_updated_at | timestamp nullable |  |
| manual_correction_note | text nullable | admin |
| is_active | boolean |  |
| created_at | timestamp |  |
| updated_at | timestamp |  |

Índexs: `source_id`, `source_code`, `name`, `municipality`, `comarca_id`, `service_id`, `ownership`.

### `centre_stages`

| Camp | Tipus |
|---|---|
| id | uuid |
| centre_id | uuid |
| stage | enum |
| created_at | timestamp |

Unique: `(centre_id, stage)`.

### `process_cycles`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| title | text | Ex. Mandat 2026 |
| scope_label | text nullable |  |
| decision_window_date | date nullable |  |
| decision_window_label | text nullable |  |
| methodology_version_id | uuid nullable | FK |
| is_active | boolean | només un actiu |
| created_at | timestamp |  |
| updated_at | timestamp |  |

### `process_scope_items`

| Camp | Tipus |
|---|---|
| id | uuid |
| process_cycle_id | uuid |
| scope_type | enum: catalunya, servei, comarca |
| scope_id | uuid nullable |
| created_at | timestamp |

### `phases`

| Camp | Tipus |
|---|---|
| id | uuid |
| process_cycle_id | uuid |
| phase | enum |
| status | enum: closed, open, completed |
| opened_at | timestamp nullable |
| closed_at | timestamp nullable |
| opened_by | uuid nullable |
| closed_by | uuid nullable |
| created_at | timestamp |

Unique: `(process_cycle_id, phase)`.

### `phase_events`

Historial immutable de canvis de fase. `phases` guarda l’estat actual; `phase_events` explica com s’hi ha arribat.

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| process_cycle_id | uuid | FK |
| phase | enum | fase afectada |
| from_status | enum nullable | estat anterior |
| to_status | enum | estat nou |
| event_type | text | opened, closed, completed, reopened |
| public_reason | text nullable | visible si escau |
| private_note | text nullable | només admin |
| actor_id | uuid | FK users |
| created_at | timestamp |  |

Índexs: `(process_cycle_id, phase, created_at)`.

### `methodology_versions`

| Camp | Tipus |
|---|---|
| id | uuid |
| version_label | text |
| content_md | text |
| content_hash | text |
| guarantor_name | text nullable |
| guarantor_url | text nullable |
| locked_at | timestamp nullable |
| created_by | uuid |
| created_at | timestamp |

### `process_settings`

| Camp | Tipus |
|---|---|
| id | uuid |
| process_cycle_id | uuid |
| key | text |
| value | jsonb |
| locked_during_vote | boolean |
| updated_by | uuid nullable |
| created_at | timestamp |
| updated_at | timestamp |

Unique: `(process_cycle_id, key)`.

## Problemes

### `problems`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| process_cycle_id | uuid | FK |
| title | text |  |
| description | text |  |
| category_id | uuid nullable | FK |
| stage_scope | enum | `stageScope`: primary, secondary, both |
| perceived_scope | enum | `territorialScope`: centre, comarca, servei, catalunya |
| created_by | uuid | no públic |
| centre_id | uuid | centre del creador |
| comarca_id | uuid | snapshot |
| service_id | uuid | snapshot |
| documented_evidence | text nullable | URL/text |
| documented_evidence_verified_at | timestamp nullable | per admin |
| documented_evidence_verified_by | uuid nullable |  |
| distribution_evidence_level | enum nullable | cached L1-L4 calculat només amb confirmacions |
| evidence_level | enum nullable | display/cache final: L1-L4 o L5 si documentació verificada |
| prevalence_centres_count | integer | cached |
| prevalence_comarques_count | integer | cached |
| prevalence_services_count | integer | cached |
| status | enum | active, hidden, archived |
| created_at | timestamp |  |
| updated_at | timestamp |  |

### `problem_confirmations`

| Camp | Tipus |
|---|---|
| id | uuid |
| problem_id | uuid |
| user_id | uuid |
| centre_id | uuid |
| comarca_id | uuid |
| service_id | uuid |
| professional_profile | enum |
| created_at | timestamp |

Constraints:

- unique `(user_id, problem_id)`;
- índex `(problem_id, centre_id)`;
- índex `(problem_id, service_id)`;
- índex `(problem_id, professional_profile)`.

Nota: `distribution_evidence_level` permet saber si un problema documentat és només reportat, territorial o sistèmic. Si `evidence_level = 'L5_documented'`, la UI ha de mostrar també el nivell distributiu, per exemple “L4 sistèmic + documentat”.

## Propostes

### `proposals`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| process_cycle_id | uuid | FK |
| title | text |  |
| summary | text |  |
| category_id | uuid | FK |
| stage_scope | enum | `stageScope`: primary, secondary, both |
| territorial_scope | enum | `territorialScope`: centre, comarca, servei, catalunya |
| target_population | text | required for readiness |
| problem_definition | text |  |
| current_situation | text |  |
| implementation_level | enum | `implementationLevel`: centre, municipality, servei, departament, parlament, estat, other |
| competent_authority | enum | `competentAuthority`: centre, departament, parlament, estat, altre |
| timeframe | enum | `timeframe`: immediate, one_term, one_school_year, two_school_years, four_school_years, structural |
| dependencies | text nullable |  |
| legal_changes_required | text nullable |  |
| risks | text nullable |  |
| mitigation | text nullable |  |
| author_id | uuid | no públic |
| author_centre_id | uuid | snapshot |
| lifecycle_status | enum | draft, submitted, under_review, deliberation, consolidated, finalist, archived, merged |
| readiness_status | enum | incomplete, ready, blocked |
| ballot_eligibility_status | enum | eligible, incomplete, low_problem_prevalence, merged, admin_blocked, out_of_scope |
| merged_into_proposal_id | uuid nullable | self FK |
| is_example | boolean | seed examples |
| created_at | timestamp |  |
| updated_at | timestamp |  |

Índexs: status, category, stage, authority, timeframe, author, cycle.

### `proposal_versions`

| Camp | Tipus |
|---|---|
| id | uuid |
| proposal_id | uuid |
| version_number | integer |
| snapshot | jsonb |
| created_by | uuid |
| change_note | text nullable |
| created_at | timestamp |

### `proposal_problems`

| Camp | Tipus |
|---|---|
| proposal_id | uuid |
| problem_id | uuid |
| created_at | timestamp |

PK composta: `(proposal_id, problem_id)`.

### `proposal_demand_tiers`

| Camp | Tipus | Notes |
|---|---|---|
| id | uuid | PK |
| proposal_id | uuid | FK |
| tier_type | enum | full, minimum_viable |
| measure | text | mecanisme concret |
| practical_change | text | què canvia |
| implementer | text | qui ho implementa |
| beneficiaries | text |  |
| one_off_or_recurring | enum | one_off, recurring, both |
| minimum_not_applicable_reason | text nullable | només zero cost |
| cost_id | uuid nullable | FK proposal_costs |
| created_at | timestamp |  |
| updated_at | timestamp |  |

Unique: `(proposal_id, tier_type)`.

### `proposal_costs`

| Camp | Tipus |
|---|---|
| id | uuid |
| proposal_id | uuid |
| demand_tier_id | uuid nullable |
| cost_model_type | enum |
| estimated_annual_cost_eur | numeric |
| estimated_one_off_cost_eur | numeric |
| estimated_first_year_cost_eur | numeric |
| estimated_recurring_yearly_cost_eur | numeric |
| uncertainty_level | enum: low, medium, high |
| calculation_mode | enum: manual, calculated |
| parameters | jsonb |
| calculation_notes | text |
| hidden_cost_note | text nullable |
| created_by | uuid |
| created_at | timestamp |
| updated_at | timestamp |

### `proposal_cost_assumption_versions`

Link entre cost i versions de supòsits.

| Camp | Tipus |
|---|---|
| proposal_cost_id | uuid |
| cost_assumption_version_id | uuid |

### `proposal_impact`

| Camp | Tipus |
|---|---|
| id | uuid |
| proposal_id | uuid unique |
| education_quality | integer 1-5 |
| equity | integer 1-5 |
| teacher_workload | integer 1-5 |
| inclusion | integer 1-5 |
| student_wellbeing | integer 1-5 |
| implementation_difficulty | integer 1-5 |
| expected_impact_text | text |
| monitoring_indicator | text |
| evaluation_notes | text nullable |
| created_at | timestamp |
| updated_at | timestamp |

### `proposal_readiness`

| Camp | Tipus |
|---|---|
| proposal_id | uuid PK |
| missing_fields | jsonb |
| complete_fields | jsonb |
| anti_vagueness_warning | boolean |
| anti_vagueness_reason | text nullable |
| linked_problem_prevalence_centres | integer |
| is_ready | boolean |
| is_ballot_eligible | boolean |
| computed_at | timestamp |

## Reptes i comentaris

### `proposal_challenges`

| Camp | Tipus |
|---|---|
| id | uuid |
| proposal_id | uuid |
| user_id | uuid |
| challenge_type | enum |
| body | text |
| author_response | text nullable |
| status | enum: visible, hidden, resolved |
| hidden_by | uuid nullable |
| hidden_reason | text nullable |
| created_at | timestamp |
| updated_at | timestamp |

Unique: `(user_id, proposal_id, challenge_type)`.

### `comments`

Opcional en MVP; si s’implementa, ha de ser simple i moderable.

## Fusió

### `proposal_merges`

| Camp | Tipus |
|---|---|
| id | uuid |
| source_proposal_id | uuid |
| target_proposal_id | uuid |
| proposed_by | uuid |
| approved_by | uuid nullable |
| status | enum: proposed, approved, rejected |
| public_rationale | text |
| admin_note | text nullable |
| created_at | timestamp |
| decided_at | timestamp nullable |

## Vot

### `voting_rounds`

| Camp | Tipus |
|---|---|
| id | uuid |
| process_cycle_id | uuid |
| title | text |
| status | enum: draft, open, closed, published |
| opened_at | timestamp nullable |
| closed_at | timestamp nullable |
| created_at | timestamp |

### `ballot_proposals`

| Camp | Tipus |
|---|---|
| voting_round_id | uuid |
| proposal_id | uuid |
| added_by | uuid |
| added_reason | text |
| created_at | timestamp |

PK: `(voting_round_id, proposal_id)`.

Guard DB: només propostes amb `ballot_eligibility_status = 'eligible'`.

### `votes`

| Camp | Tipus |
|---|---|
| id | uuid |
| voting_round_id | uuid |
| user_id | uuid |
| status | enum: draft, submitted |
| submitted_at | timestamp nullable |
| voter_centre_id | uuid |
| voter_comarca_id | uuid |
| voter_service_id | uuid |
| voter_professional_profile | enum |
| voter_stage_group | enum |
| created_at | timestamp |
| updated_at | timestamp |

Unique: `(voting_round_id, user_id)`.

### `vote_allocations`

| Camp | Tipus |
|---|---|
| id | uuid |
| vote_id | uuid |
| proposal_id | uuid |
| points | integer |
| created_at | timestamp |
| updated_at | timestamp |

Constraints:

- unique `(vote_id, proposal_id)`;
- `points >= 0`;
- `points <= 40`;
- trigger: suma per `vote_id` <= 100;
- trigger: si `votes.status = 'submitted'`, suma per `vote_id` = 100.

## Costos i supòsits

### `cost_assumptions`

| Camp | Tipus |
|---|---|
| id | uuid |
| key | text unique |
| label_ca | text |
| unit | text |
| current_version_id | uuid nullable |
| locked | boolean |
| source_note | text nullable |
| created_at | timestamp |
| updated_at | timestamp |

### `cost_assumption_versions`

| Camp | Tipus |
|---|---|
| id | uuid |
| assumption_id | uuid |
| value_eur | numeric |
| value_json | jsonb nullable |
| version_number | integer |
| effective_from | date |
| edited_by | uuid |
| edit_note | text |
| created_at | timestamp |

## Resultats i informe

### `proposal_result_summaries`

Opcional com a cache.

| Camp | Tipus |
|---|---|
| proposal_id | uuid |
| voting_round_id | uuid |
| total_points | integer |
| active_voters | integer |
| reach | numeric |
| percent_available_points | numeric |
| points_per_euro | numeric nullable |
| consensus_tier | enum |
| mandate_strength | enum |
| computed_at | timestamp |

### `final_reports`

| Camp | Tipus |
|---|---|
| id | uuid |
| process_cycle_id | uuid |
| methodology_version_id | uuid |
| title | text |
| content_html | text |
| content_hash | text |
| generated_by | uuid |
| published_at | timestamp nullable |
| created_at | timestamp |

### `mandate_demand_responses`

| Camp | Tipus |
|---|---|
| id | uuid |
| final_report_id | uuid |
| proposal_id | uuid |
| status | enum |
| response_text | text nullable |
| evidence_url | text nullable |
| updated_by | uuid |
| created_at | timestamp |
| updated_at | timestamp |

## Logs

### `moderation_logs`

| Camp | Tipus |
|---|---|
| id | uuid |
| actor_id | uuid |
| action_type | enum |
| entity_type | text |
| entity_id | uuid |
| public_reason | text nullable |
| private_note | text nullable |
| metadata | jsonb |
| created_at | timestamp |

### `imports`

| Camp | Tipus |
|---|---|
| id | uuid |
| import_type | enum |
| source_url | text |
| source_dataset_id | text nullable |
| status | enum |
| rows_seen | integer |
| rows_inserted | integer |
| rows_updated | integer |
| error_message | text nullable |
| started_at | timestamp |
| finished_at | timestamp nullable |
| run_by | uuid nullable |

## Triggers imprescindibles

### Total de punts <= 100

Pseudocodi SQL per impedir sobreassignació mentre el ballot és esborrany o enviat:

```sql
CREATE FUNCTION enforce_vote_total_points()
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
```

El trigger s’ha d’executar després d’insert/update.

Per a l’enviament final cal un segon guard, executat quan `votes.status` passa a `submitted`:

```sql
IF (
  SELECT COALESCE(SUM(points), 0)
  FROM vote_allocations
  WHERE vote_id = NEW.id
) != 100 THEN
  RAISE EXCEPTION 'Submitted vote must allocate exactly 100 points';
END IF;
```

Aquest guard ha d’anar dins la mateixa transacció que desa allocations i canvia l’estat del vot.

### Només finalistes elegibles al ballot

Trigger o constraint amb funció:

```sql
IF proposal.ballot_eligibility_status != 'eligible' THEN
  RAISE EXCEPTION 'Proposal is not ballot eligible';
END IF;
```

## Índexs mínims

- `users(email)`
- `centres(source_id)`
- `centres(source_code)`
- `centres(service_id, comarca_id)`
- `problems(process_cycle_id, evidence_level)`
- `problems(process_cycle_id, distribution_evidence_level)`
- `problem_confirmations(problem_id, centre_id)`
- `proposals(process_cycle_id, lifecycle_status)`
- `proposals(category_id, stage_scope, competent_authority)`
- `proposal_challenges(proposal_id, challenge_type)`
- `votes(voting_round_id, status)`
- `vote_allocations(proposal_id)`
- `moderation_logs(entity_type, entity_id)`
- `cost_assumptions(key)`
