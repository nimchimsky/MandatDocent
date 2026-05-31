# Build "Mandat Docent" — a bottom-up costed-consensus *mandate machine* for Catalan education professionals

You are an expert full-stack engineer, product designer, civic-tech architect, and database modeller. Build a complete, production-oriented MVP web application from scratch called **Mandat Docent**.

This document is the full specification. It is self-contained. Read all of it before writing code. Where there is ambiguity, make the most reasonable decision and document it inline in the README under "Decisions & assumptions". Do not stop unless an ambiguity completely blocks implementation.

A note on scope discipline before you start: this spec is deliberately ambitious about *what the output must prove* and deliberately conservative about *machinery*. Whenever a requirement can be met with a stored field, a SQL aggregate, and a clear presentation rather than a new subsystem, do it the simple way. Do not over-engineer. The most valuable parts of this platform are not technically hard; they are choices about framing, comparability, and honesty.

---

## 0. Mission: a mandate machine, not a voting website

Catalonia has tens of thousands of public education professionals. They share complaints constantly, but those complaints almost never reach government or unions as **comparable, costed, time-bound, broadly-agreed demands**. They arrive as anecdotes, petitions, or single-union platforms that are easy to dismiss as "one faction", "a Twitter mood", or "the sector that shouts loudest".

Mandat Docent fixes exactly that. Internally and in all design decisions, think of it as a **mandate machine**, not a voting platform. The question is never "which proposal got the most votes?" It is:

> What concrete, costed, authority-addressed, broadly-supported improvements can the education community defend *together*, on a negotiation table, without looking amateur?

Anger enters the system at the top of the funnel; what exits at the bottom is a credible, negotiation-ready mandate. Every final demand must answer: **what problem is proven, what measure is demanded, who can actually grant it, what it roughly costs, what trade-off it implies, how many centres confirm the problem, and whether the demand bridges different teacher profiles and territories.**

The platform moves bottom-up: centre → comarca → servei territorial → Catalunya.

### 0.1 — The seven design commitments

These are not flavour. They shape the data model and the process. Implement all of them.

1. **Two layers: problems first, then solutions.** Problems are collected at near-zero friction and confirmed one-click; solutions are structured, costed measures that *attach* to problems. This kills the "show-off writer" bias and produces the hardest-to-fake evidence in the system: prevalence by distinct centres. (§7, §10)
2. **A problem evidence ladder.** Prevalence is refined into five honest evidence levels, from a single report to a documented system-wide pattern, so the platform never confuses "this happens in my centre" with "this is demonstrably systemic". (§10.1)
3. **Consensus is measured, not assumed.** Intensity (how much a passionate group wants something) is reported *separately* from breadth (agreement across the population's fault lines). A mandate needs breadth. (§10)
4. **Cost comparability + a real budget envelope, with visible trade-offs.** A shared, partly-locked cost-assumptions table makes a €30M ask and a €2M ask genuinely comparable; a fixed envelope forces "funding this means not funding that"; and the UI shows the *opportunity cost* of each expensive demand in human terms. This is the anti-naivety core. (§9, §14)
5. **The right authority, a zero-cost fast track, and a two-tier demand.** Every proposal declares who can actually grant it; zero-cost/regulatory demands get their own fast track (the credibility down-payment); and every costed proposal declares both a **full demand** and a **minimum viable demand** so it survives a "too expensive" reply instead of dying. (§7, §9, §19)
6. **Quality through discipline, not rhetoric.** Proposals pass a demand-discipline readiness bar and a structured, in-the-open **red-team challenge** step before the vote, so boring-but-useful demands can beat impressive-but-vague ones. (§8, §12)
7. **Representativeness and honesty are public outputs.** Coverage (% of centres, distribution across territories/stages/profiles, where it's thin) is a first-class dashboard; the final mandate openly states its own weak spots and classifies each demand by how strong a claim it can honestly make. Overclaiming is what lets the Department attack the report. (§11, §19)

**Before writing any code, output a short "Architecture summary" (≈400–600 words) restating the chosen architecture and how these seven commitments map to the data model and phases. Then implement.**

### 0.2 — Operating model and legitimacy (informs the build; you are not building an NGO)

Three real-world facts shape product requirements. Implement the *product hooks*, not the politics.

- **Operator neutrality is a design requirement, not a vibe.** The software must be adoptable by any union, federation of claustres, or the Department itself without anyone being able to call it "one faction's tool". Concretely: zero party/union branding anywhere; a configurable **independent methodological guarantor** credit shown on the Metodologia page (e.g., a public university education faculty that audits the bridging math); and a fully public, version-stamped methodology. The legitimacy claim is "here is exactly how the numbers are computed, audited by a named neutral party, and you can check it."
- **Cold start is the real enemy.** A platform needing tens of thousands that launches at zero is dead on arrival, and the representativeness dashboard will publicly broadcast that. The platform must therefore support running a **scoped pilot** (one or two serveis territorials) as a first real cycle, with all coverage figures honestly scoped to that perimeter. Implement a `process_scope` setting (Catalunya-wide, or a list of pilot servei-territorial / comarca ids) that the dashboards and report respect.
- **A mandate is perishable.** Power exists only near real decision windows (budget negotiation, the *mesa sectorial*, election manifestos). The process is a *timed campaign*, not a standing site. Implement a configurable `DECISION_WINDOW_DATE` that the home page and report use to frame urgency ("this mandate is being assembled ahead of …"), and a lightweight post-mandate **government-response tracker** (§18, §19) so the platform becomes a pressure mechanism rather than a one-off consultation.

---

## 1. Required stack

Use this stack unless there is an extremely strong, documented technical reason not to:

- Next.js, latest stable version, App Router.
- TypeScript, strict mode.
- Tailwind CSS.
- shadcn/ui, or simple accessible components if lighter.
- PostgreSQL on **Neon**.
- **Drizzle ORM** (preferred over Prisma — lighter, more serverless-friendly). Use the Neon serverless driver where appropriate.
- Vercel for deployment, GitHub-based automatic deployment.
- Auth.js / NextAuth with **Google OAuth**.
- **Zod** for all validation (shared schemas client + server).

Hard constraints:

- Free or near-free services only.
- No Railway. No Supabase. No Firebase.
- No file-storage service in v1.
- No background-worker infrastructure in v1.
- No paid dependencies. No unnecessary external services.

The only accounts/services required for the MVP:

1. GitHub
2. Vercel
3. Neon
4. Google OAuth credentials

If you propose any additional service, justify it clearly in the README and make it optional.

---

## 2. Deployment requirements

The project must be deployable to Vercel directly from GitHub. Provide:

- Complete source code.
- `.env.example`.
- Database schema.
- Migration scripts (Drizzle migrations, `drizzle-kit`).
- Seed script.
- Admin seed instructions.
- README with full setup.
- Vercel deployment instructions.
- Neon setup instructions.
- Google OAuth setup instructions.
- Local development instructions.
- Production checklist.

Use these environment variables (do not hardcode secrets):

```env
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Identity gate — see §4. Default reflects the fact that all Catalan public
# education staff hold an xtec.cat Google account.
ALLOWED_EMAIL_DOMAINS=xtec.cat,educacio.gencat.cat,gencat.cat
ADMIN_EMAILS=
SUPERADMIN_EMAILS=

# Process scope — Catalunya-wide or a scoped pilot (§0.2). Empty = Catalunya.
# Comma-separated servei-territorial ids (or comarca ids) for a pilot perimeter.
PROCESS_SCOPE_SERVEI_TERRITORIAL_IDS=
PROCESS_SCOPE_LABEL=

# Decision window the campaign targets (§0.2). ISO date. Used only for framing.
DECISION_WINDOW_DATE=
DECISION_WINDOW_LABEL=

# Independent methodological guarantor credited on the Metodologia page (§0.2).
METHODOLOGY_GUARANTOR_NAME=
METHODOLOGY_GUARANTOR_URL=

# Budget envelope(s) used by the framing UI and report (euros). Parameterised,
# never hardcoded. Provide a primary "realistic" figure and optional scenarios
# so the trade-off is visible without being demoralising (§9.3). Look up the real
# discretionary/marginal figure at setup.
BUDGET_ENVELOPE_EUR=
BUDGET_ENVELOPE_AUSTERE_EUR=
BUDGET_ENVELOPE_AMBITIOUS_EUR=
BUDGET_ENVELOPE_MEANING=   # short Catalan note: what this figure represents

# Anti agenda-capture (§7, §13). Cap eligible proposals per author per round,
# and the minimum problem prevalence a proposal's linked problems must reach
# for it to be ballot-eligible.
MAX_PROPOSALS_PER_AUTHOR_PER_ROUND=5
BALLOT_MIN_PROBLEM_PREVALENCE_CENTRES=10

# Minimum voters in a stratum before it counts toward bridging (see §10).
CONSENSUS_MIN_STRATUM_VOTERS=30

# Official open-data centre dataset (see §17).
CENTRES_DATASET_ID=kvmv-ahh4
CENTRES_DATASET_BASE_URL=https://analisi.transparenciacatalunya.cat
```

---

## 3. Language and interface

- The user interface is **Catalan only**.
- All visible strings, labels, errors, emails-in-app, and the report are in Catalan.
- Keep code identifiers, comments, and this spec's concepts in English.
- Tone: modern, clean, civic-tech, serious, transparent, trustworthy. Not childish, not party-political, not union-branded.
- Visual style: clean, mobile-friendly, accessible, and usable on **old school laptops** (no heavy client bundles, no required animation).

---

## 4. Identity and integrity

Identity is the foundation of the platform's legitimacy. Get it right.

- Login is **Google OAuth**, restricted to the domains in `ALLOWED_EMAIL_DOMAINS`.
- **`xtec.cat` is the primary identity.** Every Catalan public education worker holds a Department-issued `xtec.cat` Google account. Because these accounts are centrally issued, they are very hard to fabricate at scale — making domain-gated Google login a strong (not merely cosmetic) integrity floor. Treat one verified `xtec.cat` account as one person.
- One person → one account → one budget per voting round. Enforce one-vote-per-round in the database (§21 constraints).
- Reject and clearly explain logins from non-allowed domains.

**Anti-capture rules (publish these before any vote opens):**

- Raw aggregation is strictly **one-teacher-one-budget, no weighting**. Never silently weight votes; weighting invites accusations of manipulation. (Stratification for the *consensus view* in §10 is a separate, openly-published transform, not a change to raw totals.)
- **Agenda capture is a distinct threat from vote capture, and is addressed separately (§7, §13):** authorship is capped per round, and proposals whose linked problems do not clear a minimum prevalence cannot reach the ballot — so a faction cannot flood the agenda with polished proposals on a low-prevalence pet topic.
- Provide an **optional centre-normalised view** in results so a few very large schools cannot visually dominate the raw totals — but it is a *view*, clearly labelled, never the canonical number.
- Publish the full aggregation and bridging rules on a public "Metodologia" page, with a version stamp and the methodological-guarantor credit, **before** voting opens. The methodology page content must be locked (read-only) for the duration of an open voting phase.
- Keep the platform scrupulously union- and party-neutral so any organisation can adopt it rather than dismiss it.

**Privacy is non-negotiable here too:** identity is used only for integrity (de-duplication, one-vote enforcement, stratum assignment). It is never shown publicly. See §16.

---

## 5. Participants and professional profile

Participants are education professionals. **Professional profile is a first-class field** because it is one of the consensus strata (§10). On first login, ask the user to self-declare:

- **Profile** (single select): docent primària · docent secundària · docent FP · docent ensenyaments de règim especial · docent adults · professional d'orientació · educador/a social · TIS · TEI · vetllador/a · PAE / personal de suport · personal d'administració i serveis · altre personal educatiu.
- **Primary centre** (chosen from the imported official centre list — typeahead by name/code/municipi).
- The centre determines **comarca** and **servei territorial educatiu** automatically (derived from import data; not free text).

Profile and centre can be edited later but changes are logged. These three facts (profile, centre, derived territory) are the strata used for representativeness and bridging.

---

## 6. Roles

- **Participant** — view public lists and aggregated results; create/confirm problems; create proposals; edit own draft proposals before submission; post structured challenges and comments during deliberation; vote and allocate the 100-point budget during voting; view proposal status and readiness.
- **Synthesiser** (see §12) — a participant additionally granted, per comarca or servei territorial, the ability to propose merges and consolidations *in the open*; cannot delete or override votes.
- **Admin** — manage phases; import/manage centres and territories; review proposals; mark complete/incomplete and eligible/not eligible; approve merges; resolve/curate challenges; archive; advance proposals (with required public justification); manage categories and cost assumptions; record government responses in the tracker; view aggregated participation; generate the final report.
- **Superadmin** — manage admins and synthesisers; configure global settings, scope, envelope and decision window; run seed/import operations; access technical diagnostics.

Role bootstrap: `SUPERADMIN_EMAILS` and `ADMIN_EMAILS` env vars seed initial roles; a database `role` field is the source of truth thereafter. Every privileged action writes a moderation/audit log entry.

---

## 7. Proposal structure

A proposal evolves from a rough idea into a structured measure. It can be saved as a **draft** with partial info, but cannot **advance** until it meets the readiness bar (§8). Sections:

### A. Basic identification
- Title · short summary · main category (§15) · optional secondary tags · educational stage scope (primary / secondary / both) · optional sub-scope · territorial scope (centre / comarca / servei territorial / Catalunya) · status.
- **Linked problems**: one or more problem-layer items this proposal claims to address. **Ballot eligibility depends on the prevalence of these problems** (§13): a proposal whose linked problems do not collectively reach `BALLOT_MIN_PROBLEM_PREVALENCE_CENTRES` distinct centres cannot be voted on. This ties the solution layer back to the genuine bottom-up signal and is a core anti–agenda-capture device.

### B. Problem definition
- What problem does this solve? · Where does it occur? · Who is affected? · What evidence/observations support this? · Why is the current situation insufficient?

### C. Proposed measure — **two-tier demand (required for costed proposals)**
- **Full demand** — the ideal measure: exact measure · what changes in practice · who implements it · who benefits · one-off vs recurring.
- **Minimum viable demand** — the smallest version that would still produce meaningful improvement. This is the single most negotiation-useful field in the platform: it pre-empts the classic "too expensive, therefore nothing" reply.
  - *Example.* Full: "one TIS/social educator in every public school and institute." Minimum viable: "one full-time TIS/social educator in every high-complexity centre with more than X students, prioritising centres with repeated absenteeism/conflict indicators."
- Each tier carries its **own cost link** (§9), so the report can show both price points.
- `zero_or_regulatory_cost` proposals may state a single tier if a minimum-viable version is not meaningful; the readiness panel handles this.

### D. Implementation
- Implementation level: centre / municipality / servei territorial / Departament / **Parlament de Catalunya** / **Estat espanyol** / other.
- Timeframe: immediate · within 1 term · within 1 school year · 2 school years · 4 school years · structural/long-term.
- Dependencies · legal/administrative changes required · risks/unintended consequences · mitigation.

### E. Competent authority (required)
A single explicit field: **who can actually grant this** — `centre`, `departament`, `parlament`, `estat`, `altre`. This is a feasibility filter that completeness checks miss: a proposal can be "complete" yet addressed to nobody able to grant it. The UI must warn when the competent authority is `estat` (outside Generalitat budget) so authors and readers understand the leverage path. Group the final report partly by competent authority.

### F. Costing
See §9. Both demand tiers are costed.

### G. Expected impact
- Expected impact on: education quality · equity · teacher workload · inclusion · student wellbeing · implementation difficulty.
- Success indicators · how it could be evaluated after implementation. **At least one concrete monitoring indicator** is required for the report's negotiation block (§19).

### H. Anti-vagueness rule (enforced softly in the readiness panel)
The measure field must describe a concrete mechanism, not a sentiment. "More respect for teachers" is not a demand; "binding 5-working-day response deadlines for administrative procedures" is. The readiness panel flags proposals whose measure reads as a slogan (heuristic: no quantity, no mechanism, no deadline, no named instrument) with a non-blocking warning prompting the author to make it concrete.

---

## 8. Readiness for next round (demand discipline)

Compute a visible **readiness panel** for every proposal: list of complete fields, list of missing required fields, the anti-vagueness flag, and an eligible / not-eligible badge.

Minimum required to advance:
title · linked problem(s) clearing the prevalence gate · concrete measure (full demand) · minimum viable demand *(or explicit "not applicable" for zero-cost)* · educational stage scope · category · target population · competent authority · implementation level · implementation timeframe · cost model type · cost estimate **or** clearly stated cost assumptions (for both tiers where applicable) · expected impact · at least one success/monitoring indicator · risks/limitations.

A draft may be saved missing any of these; it simply cannot be marked eligible.

---

## 9. Costing, the shared assumptions table, the budget envelope, and cost realism

### 9.1 Cost models
Every proposal (per demand tier) has a `cost_model_type`:

1. `zero_or_regulatory_cost`
2. `fixed_total_cost`
3. `per_centre`
4. `per_student`
5. `per_group`
6. `per_professional_fte`
7. `per_hour`
8. `per_square_meter`
9. `per_unit_or_item`
10. `mixed_model`

Each cost record stores: estimated annual cost · estimated one-off cost · estimated total first-year cost · estimated recurring yearly cost · cost assumptions used · calculation notes · **uncertainty level (low/medium/high)** · whether the estimate is manual or calculated · **hidden/implementation cost note** (training, spaces, coordination, substitution costs that the headline figure omits).

Provide a `/lib/costing` module with one pure, unit-tested function per model. Examples to implement exactly:

- `per_professional_fte`: `gross_annual_cost_per_fte × fte_per_centre × target_centres`.
- `per_unit_or_item`: `unit_cost × units_per_centre × target_centres`.
- `per_square_meter` / `mixed_model`: `cost_per_m2 × estimated_m2 + installation_cost`.
- class-size reduction (`mixed_model`): `additional_groups × teacher_fte_cost + classroom/space costs`.
- `zero_or_regulatory_cost`: `direct_budget_cost = 0; teacher_time_saved = hours_per_teacher × number_of_teachers`.

The app must **not** pretend to produce official budget figures. It produces transparent, inspectable estimates with visible assumptions. Show ranges and confidence, never false precision.

### 9.2 Shared, partly-locked cost-assumptions table
A reusable `cost_assumptions` table seeded with authoritative reference figures, e.g.: gross annual cost of one teacher FTE; one social-educator FTE; one TIS/TEI/support FTE; one classroom adaptation; one air-quality sensor; one m² of shade/climate intervention; one laptop/device; one hour of training/coordination time.

- A subset is flagged `locked = true` (the canonical references). Authors **cannot override locked values**, only attach a note explaining why their case differs. This is what makes a €30M proposal and a €2M proposal genuinely comparable.
- Admins (not authors) may edit assumptions; each edit is versioned and logged. Every proposal cost must record **which assumption versions it used**, shown on the proposal detail page.

### 9.3 Budget envelope and visible trade-offs (anti-naivety device)
- Global envelope settings (parameterised; look up the real Catalan figure at setup, never hardcode). Provide a primary "realistic" figure plus optional `austere`/`ambitious` scenarios and a short `BUDGET_ENVELOPE_MEANING` note stating exactly what the figure represents (e.g., "marginal money a new budget law could plausibly add", not "this year's leftover slack"). The framing of the envelope is a deliberate choice — a tiny "today's discretionary slack" figure makes every real demand read as impossible and the exercise feel performative.
- During the budget vote and in results, show a running total: "if the current top N were funded, that's €Y = Z% of the envelope." When the running selection exceeds the envelope, show it clearly. The point is to force genuine trade-offs, not to block anything.
- **Opportunity-cost display.** On any expensive proposal, render its cost in human-comparable terms drawn from the locked assumptions, e.g.: "≈ €42M/year ≈ N support-professional FTEs ≈ M classroom climate interventions ≈ K coordination/training hours." Not to discourage ambition — to make prioritisation serious.

### 9.4 Cost realism (a computed, displayed summary — not a new subsystem)
For each proposal compute and display a compact **cost realism** summary from data already captured: cost model · uncertainty/confidence · recurring vs one-off · hidden-cost note present (y/n) · authority fit (does the named competent authority actually control this budget?) · **budget share** (% of the chosen envelope) · **cost per affected unit** (per centre / per student / per professional, derived from the cost model). This makes "hire one social educator in *every* centre" and "…in every high-complexity secondary centre over X students" visibly different in negotiability.

---

## 10. The consensus model (central)

This is the heart of the platform. Implement it precisely and document it on the public "Metodologia" page.

### 10.1 Two layers, two consensus signals — and a problem evidence ladder

- **Problem prevalence (one-click consensus).** On the problem layer, any participant can mark "**Això també passa al meu centre**" on a problem. The signal is the count of **distinct centres** (and distinct comarques / serveis territorials) confirming the problem — not raw clicks. One confirmation per person per problem, enforced in DB. Prevalence is the primary ranking of problems and the cleanest bottom-up evidence in the system.
- **Problem evidence ladder (computed, displayed as a badge).** Refine raw prevalence into five honest levels so the platform never over-generalises:
  - **L1 — Reportat:** reported by one or more people.
  - **L2 — Confirmat al centre:** several people from the *same* centre confirm.
  - **L3 — Patró territorial:** confirmed across several centres in one comarca / servei territorial.
  - **L4 — Sistèmic:** confirmed across multiple territories *and* multiple professional profiles.
  - **L5 — Documentat:** additionally supported by an attached reference to public data, regulation, survey, inspection report, or official statistic (an optional `documented_evidence` text/URL field; the only manually-set part of the ladder, the rest is computed from confirmations).
  - Compute L1–L4 purely from `problem_confirmations` distribution; L5 requires the documented-evidence field to be present and admin-verified. Display, e.g.: *"Manca de suport TIS en centres d'alta complexitat — 186 centres, 34 comarques, 8 serveis territorials, confirmació alta a secundària/FP/primària · Nivell 4 (sistèmic) · vinculat a 14 propostes."*
- **Solution consensus (stratified budget vote).** See below.

### 10.2 Three numbers per proposal, never collapsed
For each proposal in a voting round, compute and publish three independent numbers. Do **not** merge them into one opaque score.

1. **Intensity** — total budget points received (raw, unweighted). Also expose `% of available points received` = total points / (active voters × 100).
2. **Reach** — `distinct voters who allocated > 0 to this proposal / total active voters`. Catches "many gave a little" vs "few gave a lot".
3. **Agreement (bridging)** — how evenly reach is distributed across the population's fault lines.

Additionally surface **cost-effectiveness** (`points per estimated euro`, §14) as a co-equal headline metric, not a footnote. A demand that is cheap, broadly agreed, and high-points-per-euro is the politically un-refusable combination; the report leads with that triad (§19).

### 10.3 Strata and the bridging computation
Define three **stratum dimensions**:

- `stage` — primary / secondary / FP / règim especial / adults (use the voter's profile).
- `territory` — servei territorial educatiu (coarse enough to have volume; comarca optional as a secondary cut).
- `profile` — professional profile group (docent vs support vs orientació vs educació social, etc.).

For a proposal `p`, dimension `D`, stratum `s ∈ D`:

```
stratum_reach(p, s) = voters_in_s_who_funded_p / active_voters_in_s
```

- **Ignore strata with fewer than `CONSENSUS_MIN_STRATUM_VOTERS` active voters** (default 30) to avoid small-sample noise. If too few strata qualify in a dimension, mark that dimension "insufficient data" rather than inventing a score.
- **Per-dimension agreement** is reported honestly as a spread across the qualifying strata. Compute, per dimension, `min_reach / max_reach` (a 0–1 "evenness ratio": 1 = every group equally engaged, near 0 = one group only) **and** keep the underlying per-stratum reach values so the UI can show the real shape ("broad across territories, concentrated in secondary"). Report each dimension separately; never silently average the three into one.

This is a transparent, SQL-computable proxy for the bridging idea used by tools like Community Notes and Pol.is (support that crosses groups), chosen over matrix factorisation precisely because it is explainable and cannot be accused of hidden tuning.

### 10.4 Consensus tiers (thresholds published before voting)
Derive a per-proposal tier from per-dimension agreement plus overall reach, using thresholds stored in `process_settings` and shown publicly before the round opens:

- **Consens ampli** — clears the agreement threshold in **every** qualifying dimension AND overall reach ≥ threshold. (No group ignored it.)
- **Ampli però esbiaixat** — high overall reach but fails agreement in one dimension.
- **Faccional** — concentrated in one stratum.
- **Dades insuficients** — not enough voters to judge.

### 10.5 Mandate strength (per demand — what may be claimed publicly)
Combine the consensus tier with representativeness adequacy (§11) into a single honest **claim level** per demand, used to decide what enters the un-dismissable lists in the report:

- **Senyal exploratori** — interesting but low participation/coverage.
- **Mandat sectorial** — strong within one profile/stage only.
- **Mandat territorial** — strong across several territories.
- **Mandat professional ampli** — cross-profile, cross-territory support.
- **Prioritat del sistema** — high intensity + high reach + broad consensus + costed + adequate coverage.

Only the last two may be presented as "politically unavoidable". Everything below is labelled as what it is.

### 10.6 What the lists are for
The final mandate (§19) presents ranked lists side by side:

- **Paquet prioritari amb cost** — ranked by intensity, bounded by the budget envelope. ("What we want most, costed.")
- **Via de consens** — the **Consens ampli** / **Prioritat del sistema** proposals, ranked by agreement. ("What we agree on regardless of where we teach.") This is the politically un-dismissable list.
- **Via de cost zero** — `zero_or_regulatory_cost` proposals (the credibility down-payment).

---

## 11. Representativeness dashboard

A first-class public page and an admin widget showing coverage, updated live, **honestly scoped to `PROCESS_SCOPE`**:

- % of official centres (within scope) with at least one registered participant.
- Distribution of participants and of votes across servei territorial, comarca, stage, and profile, vs. a baseline distribution where available.
- A "on som febles" list (territories/profiles under-represented) to guide outreach — this is an outreach tool, not just a disclaimer.
- Headline legitimacy figures for the report: total participants, % of centres represented, number of comarques represented, and which strata cleared the consensus minimum.

Frame the whole project around these numbers — they are the legitimacy claim handed to government and unions, and they cap the claim level of every demand (§10.5).

---

## 12. Synthesis, merging, and structured red-team challenges (peer-led, in the open)

Duplicate and near-duplicate proposals are expected, and impressive-but-weak proposals must be improvable before the vote. Both are handled **in the open**, never silently top-down.

### 12.1 Synthesis and merging
- **Synthesisers** (volunteer participants granted the role per comarca/servei territorial) can **propose** merges and consolidated versions during the consolidation step.
- An admin **approves** the merge; the action and its rationale are written to a public moderation log.
- Merge mechanics: mark one proposal `merged_into` another; the merged proposal stays viewable as **archived**; the target shows the list merged into it and is labelled a **consolidated version** publicly. Votes do **not** transfer automatically unless the phase rules explicitly allow it.
- **No AI merging in the MVP.** Add a clearly-marked placeholder service (`/lib/similarity`) returning a stub for future similarity detection; keep the actual flow manual.

### 12.2 Structured challenges (red-team-lite — replaces free-for-all comments as the quality mechanism)
During deliberation, instead of (or alongside) unstructured comments, participants and synthesisers raise **typed challenges** against a proposal, in the open, each optionally answered by the author. Free comments add noise; typed challenges add quality. Challenge types (enum):

- `cost_underestimated` · `wrong_authority` · `worsens_equity` · `creates_bureaucracy` · `too_vague_to_negotiate` · `cheaper_version_exists` · `unintended_consequence` · `legally_difficult` · `department_counterargument`.

Each challenge has a short body and an optional author response. The proposal detail page shows a compact **revisió** summary derived from open challenges, e.g.: *"Revisió: risc de cost mitjà · risc d'implementació alt · autoritat: Departament + Parlament · s'ha afegit versió mínima viable."* This is presented as improvement, not ideological blocking. Admins may hide abusive challenges (logged). No nested threads in the MVP.

---

## 13. Territorial structure, phases, and avoiding turnout fatigue

Structure: **Centre → Comarca → Servei territorial educatiu → Catalunya.** Each proposal starts at centre level.

Re-voting at all four levels would bleed turnout to nothing (fatigue is the silent killer of these processes). So the intermediate levels do **synthesis and consolidation, not repeated balloting**. Recruitment may also run territorially/sequentially per `PROCESS_SCOPE` (§0.2). Implement these global, admin-controlled phases:

1. **Problemes** — open the problem layer (report + one-click confirmation); evidence ladder computed live.
2. **Propostes** — create proposals, link them to problems; authorship capped at `MAX_PROPOSALS_PER_AUTHOR_PER_ROUND`; surface a **"problemes sense proposta"** list (high-prevalence problems with no linked proposal) to direct authoring energy at genuine consensus pain.
3. **Deliberació i repte** — structured challenges (§12.2), improvement, readiness work.
4. **Consolidació** — peer synthesis + admin-approved merges; near-duplicates combined; ballot-eligibility finalised (completeness + prevalence gate). (No public vote here.)
5. **Vot pressupostari de Catalunya** — the single Catalonia-wide (or pilot-scoped) 100-point budget vote on consolidated, ballot-eligible finalists.
6. **Informe final** — the mandate.
7. **Seguiment** — post-mandate government-response tracking (§18, §19); the platform stays alive as a pressure mechanism instead of dying after the report.

Admins open/close each phase globally. Keep the phase system simple and fixed — do not over-abstract it. Balloting happens once, at the scope level, in this MVP.

---

## 14. Voting system (symbolic budget)

- Each eligible participant receives exactly **100 symbolic budget points** per voting round.
- May allocate across multiple proposals; **max 40 points to any single proposal** (forces spreading across ≥3 proposals, an anti-capture device).
- Only ballot-eligible finalists (completeness + prevalence gate, §8/§13) appear on the ballot.
- May save a **draft ballot**; once submitted, locked unless an admin reopens the phase (logged).
- During allocation, show the live **envelope running total** and, on expensive picks, the **opportunity-cost display** (§9.3).
- Votes are anonymous in public results; individual ballots never appear on any public or admin page beyond what's strictly needed for technical de-duplication.

Result metrics displayed (aggregated only): total points · number of voters · average points per voter · % of available points received · cost estimate (both demand tiers) · **points per estimated euro** · stage scope · category · territory · timeframe · the three consensus numbers (§10) · consensus tier · mandate-strength claim level.

Aggregations available by: proposal · centre · comarca · servei territorial · category · stage scope.

---

## 15. Proposal categories

One main category per proposal (optional secondary tags). Use exactly this compact taxonomy (keep short Catalan helper text under each):

1. **Ràtios i organització de grups**
2. **Inclusió, NESE i atenció a la diversitat**
3. **Personal de suport i perfils professionals**
4. **Convivència, salut mental i benestar**
5. **Infraestructures, espais i manteniment**
6. **Confort climàtic i condicions ambientals**
7. **Materials, equipaments i digitalització útil**
8. **Burocràcia, gestió i temps docent**
9. **Currículum, avaluació i organització pedagògica**
10. **Substitucions, plantilles i estabilitat dels equips**
11. **Formació, coordinació i suport professional**
12. **Equitat territorial i condicions d'accés**

---

## 16. Privacy and ethics

- Collect no unnecessary personal data.
- **Never** show participant names publicly. Proposal cards, proposal detail, results, challenges, comments, and the report show no author. Challenges/comments display a generic/anonymous label.
- **Never** show individual votes or attribute vote choices.
- Public results are aggregated only.
- Admin pages avoid personal data except the minimum needed for technical moderation.
- Forms must show prominent warnings: do not include student names, personal medical information, or identifiable family information; describe situations in general terms. This applies especially to problem reports and the L5 documented-evidence field.
- Provide a moderation mechanism to hide/flag challenges/comments and remove sensitive content, with an admin note and a log entry. No nested comment threads in the MVP.

---

## 17. Official centre import

Source of truth for centres is the official open dataset; manual creation is the exception.

- Source: Departament d'Educació / Registre de centres docents — "Directori de centres docents", dataset id **`kvmv-ahh4`** on the Catalan Open Data (Socrata) portal. Access via CSV/JSON through the Socrata API at `CENTRES_DATASET_BASE_URL`.
- The importer (`/scripts/import-centres.ts`) must: fetch the dataset; normalise fields; store centres keeping the **original source id**; preserve update metadata; classify by municipi, comarca, servei territorial, ownership (public/concertat/privat), and stages where available; allow re-import/update **without duplicating** (upsert on source id); allow manual admin correction afterwards.
- If the dataset schema changes (expected columns missing), the importer must **fail clearly and log the problem** rather than importing garbage.
- For local dev, ship a small **fixture file** (a handful of real centres) so the app runs without hitting the live API; the seed uses it.

---

## 18. Public pages

- **Inici** — what Mandat Docent is (the "mandate machine" framing); how the process works; current phase; the decision-window framing; counts (centres, problems, proposals, participants), honestly scoped; links to explore problems, proposals, results, representativeness, methodology, the tracker.
- **Problemes** — prevalence-ranked problem list with evidence-level badges (L1–L5), filterable; one-click "passa al meu centre" when the phase is open; a "problemes sense proposta" view.
- **Propostes** — filterable list. Filters: phase · territory · centre · comarca · servei territorial · primary/secondary/both · category · cost model · timeframe · status · competent authority · consensus tier · mandate-strength · ballot-eligible (y/n).
- **Proposta (detall)** — summary · linked problems with evidence level · full demand + minimum viable demand · measure · cost estimate for both tiers (with assumption versions used) · cost-realism summary · opportunity-cost display · impact · readiness panel · competent authority · structured-challenge **revisió** summary · the three consensus numbers + tier + mandate strength (when results are public) · challenges/comments (when deliberation open).
- **Resultats** — aggregated only. Views: by category · territory · stage · cost level · timeframe · highest total points · **best cost-impact ratio (points per euro)** · consensus tier · mandate strength. Include the optional centre-normalised view, clearly labelled.
- **Representativitat** — the §11 dashboard.
- **Metodologia** — voting rules, bridging math, tiers, evidence ladder, claim levels, cost disclaimer, version stamp, and the methodological-guarantor credit; locked during open votes.
- **Seguiment** — the §19 government-response tracker (public, read-only).
- **Kit de claustre** — printable (print-CSS) offline pack to combat digital-only bias: a 30-minute claustre discussion guide, a problem-identification sheet, a proposal-drafting template, cost-awareness examples, a one-page process explainer, and a QR/link to confirm problems individually. No file uploads — pure print-CSS pages, like the report.
- **Informe final** — §19.

---

## 19. Final report = a tiered, negotiation-ready mandate (not a ranked list)

Generate a clean, public, **print-CSS** HTML page (no PDF generation in the MVP). A minister and a journalist should each grasp it in five minutes. It contains:

- Title · date · methodology version · decision-window framing · scope label.
- **Legitimacy block (with honest weak spots):** total participation, % of centres represented, number of comarques, distribution across stages/territories/profiles, and an explicit "on som febles" statement (e.g., strong in secondary/FP, weaker in rural primary; high coverage in some serveis territorials, low in others; support staff under-represented). Stating weaknesses first is what prevents the Department attacking them later.
- **Via de cost zero** — 5–8 zero-cost/regulatory demands to enact immediately (the credibility down-payment).
- **Paquet prioritari amb cost** — the costed priority package with a hard total tied to the chosen budget envelope, leading with the cheap/broad/high-ROI triad.
- **Via de consens** — the **Consens ampli** / **Prioritat del sistema** demands: what we agree on regardless of where we teach.
- **Compromisos estructurals** — a few long-horizon structural commitments (kept out of the head-to-head intensity vote so they neither crowd out nor get crowded out by small fixes).
- **Per-demand negotiation block** (the union-useful output) — for each finalist: negotiation wording · competent authority · cost estimate (full + minimum viable) · implementation calendar · **minimum acceptable version** · evidence from centres (prevalence + evidence level) · support level (the three numbers) · consensus tier · mandate-strength claim level · key risks/counterarguments (from challenges) · one suggested monitoring indicator.
- Results by category, stage, territory; top inclusion demands; top infrastructure/climate demands.
- Methodology, voting rules, cost-estimation disclaimer ("transparent estimates, not official budget certification").
- Appendix listing all finalist proposals.
- No personal data anywhere.

**Government-response tracker (Seguiment).** After the report, admins record per demand: `acceptada` · `parcialment acceptada` · `rebutjada (amb motiu)` · `sense resposta` · `implementada (amb evidència)` · `promesa incomplerta (termini superat)`. Rendered as a simple public table; this is what converts a one-off consultation into a standing pressure mechanism. Keep it a plain admin-editable table in the MVP — no automation.

---

## 20. Admin panel

Sections: Dashboard · Gestió de fases · Importació de centres · Gestió de centres · Revisió de propostes · Reptes/challenges · Fusions/consolidació · Categories i etiquetes · Supòsits de cost · Usuaris i rols (incl. synthesisers) · Resultats · Generador d'informe · Seguiment (government responses) · Registres d'auditoria/moderació.

Dashboard widgets: current phase · totals (users, centres, problems, proposals), scoped · incomplete vs eligible proposals · ballot-eligible vs prevalence-gated-out proposals · votes cast · participation by territory · representativeness summary + "on som febles" · most active categories · open challenges by type · warnings (importer failures, proposals with competent authority `estat`, strata below the consensus minimum, problems at L4+ with no linked proposal).

Advancement: at phase end the system **suggests** which proposals advance, using intensity, voters, completeness, cost transparency, prevalence of linked problems, territorial relevance, category diversity, stage diversity, consensus tier, and mandate strength. Admins may **override**, but an override **requires a public explanation** and writes a moderation log entry.

---

## 21. Database model

Clean PostgreSQL via Drizzle. UUID primary keys where appropriate; `created_at`/`updated_at` timestamps everywhere. Include at least:

`users` · `user_roles` · `centres` · `territories` · `comarques` · `educational_services` · `centre_stages` · `process_settings` · `phases` · `categories` · `tags` · **`problems`** (incl. computed/cached `evidence_level` and optional `documented_evidence`) · **`problem_confirmations`** · `proposals` · `proposal_versions` · `proposal_tags` · **`proposal_problems`** (link table) · **`proposal_demand_tiers`** (full / minimum_viable, each linking its own cost) · `proposal_costs` · `proposal_impact` · `proposal_readiness` · **`proposal_challenges`** (typed red-team challenges + optional author response) · `proposal_merges` · `comments` · `votes` · `vote_allocations` · `moderation_logs` · `imports` · `cost_assumptions` (with `locked` + version columns) · `cost_assumption_versions` · `final_reports` · **`mandate_demand_responses`** (government-response tracker).

Indexes for: proposal status · category · territory · centre · phase · educational stage · votes · user id · centre source code · problem prevalence · challenge type · ballot-eligibility.

Database-enforced constraints (do not rely on app logic alone):

- A user cannot vote twice in the same round (unique on `(user_id, round_id)` for the ballot; allocations belong to one ballot).
- Total allocations per user per round cannot exceed 100 (enforce via a checked aggregate / trigger).
- No single proposal receives more than 40 points from one user in one round (check constraint on `vote_allocations.points <= 40`).
- One problem confirmation per user per problem (unique on `(user_id, problem_id)`).
- One challenge of a given type per user per proposal (unique on `(user_id, proposal_id, challenge_type)`) to prevent challenge-spam.
- `proposal_costs` references the `cost_assumption_versions` actually used.
- A proposal is ballot-eligible only if it is complete **and** its linked problems clear `BALLOT_MIN_PROBLEM_PREVALENCE_CENTRES` (enforce in the eligibility flag's computation, with a DB-level guard on insertion into the ballot).

---

## 22. Accessibility

Semantic HTML · keyboard navigation · visible focus states · sufficient colour contrast · labels for all fields · clear error messages · mobile-friendly forms · no tiny controls · no information conveyed by colour alone (consensus tiers, evidence levels, mandate-strength, and uncertainty levels must also carry text/icons). Test on a low-powered laptop profile. The Kit de claustre and Informe pages must print cleanly in black and white.

---

## 23. Implementation quality

Strict TypeScript · clear folder structure · reusable components · **server-side + client-side + database validation** (Zod schemas shared) · graceful error states · loading states · empty states · useful README · seed data for local dev · no fake hardcoded results in production code · no paid dependencies · no unnecessary complexity. Use server actions or API routes consistently (pick one and justify). Prefer simple, robust solutions; do not over-engineer. Unit-test the `/lib/costing` functions, the `/lib/consensus` bridging functions, and the `/lib/evidence` ladder computation.

---

## 24. Suggested folder structure

```text
/app
  /(public)        # inici, problemes, propostes, resultats, representativitat,
                   # metodologia, seguiment, kit-claustre, informe
  /(dashboard)     # participant area: my proposals, my ballot
  /admin
  /api
/components
  /ui /forms /problems /proposals /voting /challenges /admin /results /report
/lib
  /auth /db /validation /costing /consensus /evidence /imports /permissions
  /utils /similarity(stub)
/db
  /schema /migrations /seed
/scripts
  import-centres.ts
  seed.ts
/types
/public
```

Adapt if needed but keep it understandable.

---

## 25. MVP exclusions

Do not implement: native mobile app · AI proposal merging · AI challenge generation · real PDF generation · file uploads · email notifications · forum threads / nested comments · payments · SMS verification · paid analytics · advanced BI dashboards · multilingual UI · union/party branding · automated government-response ingestion (the tracker is a manual admin table).

---

## 26. Success criteria

The MVP succeeds when:

- A user can log in with an allowed education email domain (xtec.cat primary) and declare profile + centre.
- Centres import from the official open-data source without duplication, and fail clearly on schema change.
- A participant can report a problem and confirm "passa al meu centre"; prevalence by distinct centres is computed and the evidence level (L1–L5) is shown.
- A participant can create a draft proposal, link it to problems, declare a full demand **and** a minimum viable demand, and see the readiness panel list missing fields and the anti-vagueness flag.
- Cost estimates use the shared assumptions table, cannot override locked values, show which versions were used, display a cost-realism summary, and show the budget-envelope running total plus opportunity-cost display in voting and results.
- Authorship is capped per round, and proposals whose linked problems fail the prevalence gate are kept off the ballot.
- During deliberation, participants can raise typed challenges and authors can respond, with a revisió summary on the proposal.
- An admin can review and mark proposals eligible.
- Participants can allocate 100 points (≤40 per proposal) during the vote, on ballot-eligible finalists only.
- Results appear only aggregated, with the three consensus numbers, a tier and mandate-strength per proposal, points-per-euro, and the representativeness dashboard (honestly scoped, with "on som febles").
- Admins can advance proposals through the fixed phases (override requires public explanation + log).
- Admins can generate the public HTML tiered, negotiation-ready mandate (cost-zero / costed priority / consensus / structural) with per-demand negotiation blocks, honest weak-spot statements, and no personal data; and can maintain the government-response tracker.
- A printable Kit de claustre exists.
- The app deploys to Vercel from GitHub; the database runs on Neon; the README explains every setup step.

---

## 27. Delivery format

Produce the full implementation. Include: (1) Architecture summary (§0, written first); (2) complete code; (3) database schema; (4) migration commands; (5) seed data + centre fixture **+ a handful of illustrative example problems and two-tier proposals across cost tiers, clearly flagged as examples, never as results**; (6) centre import script; (7) README; (8) `.env.example`; (9) setup/deployment/Neon/OAuth/local-dev instructions + production checklist; (10) a "Decisions & assumptions" section documenting every ambiguity you resolved.

Begin with the Architecture summary, then implement.
