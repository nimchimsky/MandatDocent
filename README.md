# Mandat Docent

Aplicacio web per convertir problemes compartits del sistema educatiu en demandes costades, comparables, prioritzades i negociables. La UI publica i de treball esta en catala i evita marca sindical o de partit.

## Architecture Summary

Mandat Docent is implemented as a production-oriented Next.js App Router application. The app is organized around the cycle defined in the documentation package: problems, proposals, deliberation, consolidation, budget voting, final report, and tracking. Public routes expose aggregated information only, while participant and admin routes model the operational work needed to move an issue from evidence to a negotiable mandate. The current implementation includes the complete route surface for the MVP, typed domain modules, validation schemas, Auth.js configuration, Drizzle schema, PostgreSQL migration SQL, voting triggers, tests, and a local example dataset clearly marked as illustrative.

The domain layer is deliberately framework-light. Evidence, costing, readiness, consensus, profile grouping, and mandate-strength calculations live in pure TypeScript modules under `src/lib/domain`. This keeps the most sensitive rules easy to test and explain on the public methodology page. Problem evidence preserves two concepts: the distribution level L1-L4 calculated from confirmations and the display level L5 when documentary evidence is verified. Proposal readiness separates completeness from ballot eligibility, so a proposal can be well written but still blocked by insufficient linked problem prevalence. Consensus separates intensity, reach, and agreement across stage, territory, and profile strata.

Persistence is shaped for Neon PostgreSQL through Drizzle. The schema in `src/lib/db/schema.ts` mirrors the core entities from the project docs: users, roles, centres, services, comarques, cycles, phases, problems, confirmations, proposals, proposal-problem links, demand tiers, costs, readiness, challenges, merges, voting rounds, ballot proposals, votes, vote allocations, final reports, tracking responses, logs, and imports. The hand-written initial migration in `db/migrations/0000_initial.sql` includes the critical database guards: vote allocations cannot exceed 100 points, submitted ballots must total exactly 100, and only eligible proposals can enter a ballot.

Auth is configured with Auth.js / NextAuth and Google OAuth in `src/lib/auth.ts`. Domain allow-listing is controlled by `ALLOWED_EMAIL_DOMAINS`. Database clients are lazily initialized in `src/lib/db/client.ts` so `next build` does not require runtime secrets. Server actions in `src/app/actions.ts` centralize the expected pattern: validate with Zod, return typed Catalan `ActionResult` responses, revalidate affected routes, and leave the persistence boundary ready for Drizzle transactions.

The UI is intentionally restrained and operational: dense lists, tables, readiness panels, cost cards, consensus metrics, print-friendly report pages, and an admin panel. It avoids personal data in public views and includes privacy, cost, methodology, representativity, and follow-up surfaces. Tests with Vitest cover the core evidence, costing, and consensus algorithms.

## Stack

- Next.js `16.2.6` App Router
- React `19.2.6`
- TypeScript `5.9.3`
- Tailwind CSS `4.3.0`
- Drizzle ORM `0.45.2`
- Neon serverless driver `1.1.0`
- Auth.js / NextAuth `5.0.0-beta.31`
- Zod `4.4.3`
- Vitest `4.1.7`

## Local Development

```bash
npm install
npm run dev -- --port 3010
```

Open `http://localhost:3010`.

## Verification

```bash
npm test
npm run lint
npm run build
```

Current verification status:

- `npm test`: 6 tests passing
- `npm run lint`: passing
- `npm run build`: passing
- Browser check: `http://localhost:3010` loads, has content, no Next.js error overlay, and renders the expected navigation and key actions.

## Environment

Copy `.env.example` and fill in the runtime values:

```bash
cp .env.example .env.local
```

Required for production persistence/auth:

- `DATABASE_URL`
- `AUTH_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `ALLOWED_EMAIL_DOMAINS`

## Database

Schema source:

- `src/lib/db/schema.ts`

Initial SQL migration with triggers:

- `db/migrations/0000_initial.sql`

Useful commands:

```bash
npm run db:generate
npm run db:migrate
npm run db:push
npm run seed
```

## Documentation Package

The original project documentation remains in:

- `docs/`
- `diagrams/`
- `data/`
- `prompts/`
- `checklists/`
- `templates/`
- `source/`

Start with `docs/00_guia_de_coherencia_i_invariants.md`, then use `checklists/acceptance_checklist.md` and `docs/20_acceptance_criteria_detallats.md` to plan further hardening.
