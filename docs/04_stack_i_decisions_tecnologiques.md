# 04 — Stack i decisions tecnològiques

## Stack obligatori recomanat

| Àrea | Elecció |
|---|---|
| Framework | Next.js App Router |
| Llenguatge | TypeScript estricte |
| Estils | Tailwind CSS |
| Components | shadcn/ui o components accessibles propis |
| Base de dades | PostgreSQL a Neon |
| ORM | Drizzle ORM |
| Auth | Auth.js / NextAuth amb Google OAuth |
| Validació | Zod |
| Hosting | Vercel |
| Repositori | GitHub |
| Tests | Vitest + Testing Library + Playwright opcional |

## Variables d’entorn

```env
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

ALLOWED_EMAIL_DOMAINS=xtec.cat,educacio.gencat.cat,gencat.cat
ADMIN_EMAILS=
SUPERADMIN_EMAILS=

PROCESS_SCOPE_SERVEI_TERRITORIAL_IDS=
PROCESS_SCOPE_LABEL=

DECISION_WINDOW_DATE=
DECISION_WINDOW_LABEL=

METHODOLOGY_GUARANTOR_NAME=
METHODOLOGY_GUARANTOR_URL=

BUDGET_ENVELOPE_EUR=
BUDGET_ENVELOPE_AUSTERE_EUR=
BUDGET_ENVELOPE_AMBITIOUS_EUR=
BUDGET_ENVELOPE_MEANING=

MAX_PROPOSALS_PER_AUTHOR_PER_ROUND=5
BALLOT_MIN_PROBLEM_PREVALENCE_CENTRES=10
CONSENSUS_MIN_STRATUM_VOTERS=30
PUBLIC_MIN_CELL_COUNT=5

CENTRES_DATASET_ID=kvmv-ahh4
CENTRES_DATASET_BASE_URL=https://analisi.transparenciacatalunya.cat
```

## Paquets principals

```json
{
  "dependencies": {
    "@auth/drizzle-adapter": "pin-exact-version-at-setup",
    "@neondatabase/serverless": "pin-exact-version-at-setup",
    "drizzle-orm": "pin-exact-version-at-setup",
    "next": "pin-exact-version-at-setup",
    "next-auth": "pin-exact-version-at-setup",
    "react": "pin-exact-version-at-setup",
    "react-dom": "pin-exact-version-at-setup",
    "zod": "pin-exact-version-at-setup",
    "lucide-react": "pin-exact-version-at-setup",
    "clsx": "pin-exact-version-at-setup",
    "tailwind-merge": "pin-exact-version-at-setup"
  },
  "devDependencies": {
    "drizzle-kit": "pin-exact-version-at-setup",
    "typescript": "pin-exact-version-at-setup",
    "vitest": "pin-exact-version-at-setup",
    "eslint": "pin-exact-version-at-setup",
    "prettier": "pin-exact-version-at-setup",
    "@testing-library/react": "pin-exact-version-at-setup",
    "@testing-library/jest-dom": "pin-exact-version-at-setup"
  }
}
```

En la implementació real, l’agent ha de consultar versions estables en aquell moment, fixar versions exactes reals a `package.json` i documentar-les. No s’ha de deixar cap dependència amb `latest`.

## Per què no Supabase, Firebase o Railway

El prompt defineix explícitament:

- Neon com a base de dades;
- Vercel com a desplegament;
- cap Railway;
- cap Supabase;
- cap Firebase.

Això manté el nombre de serveis al mínim i redueix dependències.

## Per què no API REST completa en v1

Una API REST completa és útil si hi ha app mòbil, integracions o clients externs. L’MVP és una web única. Les Server Actions redueixen complexitat.

No obstant això, s’ha de mantenir una separació clara:

- schemas Zod reutilitzables;
- funcions de domini pures;
- repositoris DB;
- components de UI sense lògica d’autorització.

Això permet afegir API en el futur sense reescriure el domini.

## Convencions de codi

- Identificadors en anglès.
- UI en català.
- Comentaris només quan expliquin decisions no òbvies.
- Errors visibles en català.
- Errors interns en anglès i sense secrets.
- Tipus estrictes.
- Cap `any` excepte justificació explícita.
- Validació a tres nivells:
  1. formulari/client;
  2. server action;
  3. DB constraint.

## Llibreries a evitar

- SDKs de pagament;
- serveis d’analítica externs;
- paquets pesats per gràfics si amb HTML/taules n’hi ha prou;
- llibreries de drag-and-drop per al vot si compliquen accessibilitat;
- generadors PDF de servidor;
- dependències d’IA.

## Estratègia de components

Components recomanats:

- `EvidenceBadge`
- `ConsensusTierBadge`
- `MandateStrengthBadge`
- `CostRealismCard`
- `OpportunityCostCard`
- `ReadinessPanel`
- `ProblemConfirmationButton`
- `ProposalCard`
- `ChallengeList`
- `BudgetAllocator`
- `RepresentativenessSummary`
- `PhaseBanner`
- `MethodologyVersionStamp`
- `AdminAuditLogTable`

## Estil visual

- Net, sobri i institucional sense ser gris.
- Targetes amb molta informació però jerarquia clara.
- Textos curts i explicatius.
- Taules filtrables però no sobrecarregades.
- Mobile-first.
- Sense animacions obligatòries.
- Ha de funcionar bé en portàtils antics.
