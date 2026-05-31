# 09 — Contractes de Server Actions i API

## Estratègia general

L’MVP utilitza Server Actions per a mutacions. Les API routes queden limitades a Auth.js i operacions tècniques.

Cada acció ha de seguir aquest patró:

1. comprovar sessió;
2. comprovar permisos;
3. validar input amb Zod;
4. executar transacció DB;
5. escriure audit log si cal;
6. retornar resultat tipat;
7. revalidar rutes afectades.

## Patró de resultat

```ts
type ActionResult<T> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };
```

Els missatges visibles són en català.

## Problemes

### `createProblem(input)`

Input:

```ts
{
  title: string;
  description: string;
  categoryId?: string;
  stageScope: StageScope;
  perceivedScope: TerritorialScope;
  documentedEvidence?: string;
  confirmForMyCentre: boolean;
}
```

Regles:

- fase `problems` oberta;
- usuari amb onboarding complet;
- rate limit;
- si `confirmForMyCentre`, crea també `problem_confirmation`;
- recalcula evidència.

### `confirmProblem(problemId)`

Regles:

- fase `problems` oberta;
- una confirmació per usuari/problema;
- desa centre/comarca/servei/perfil snapshot;
- recalcula evidència.

### `verifyDocumentedEvidence(problemId, verified)`

Admin.

Regles:

- escriu log;
- si verified i hi ha evidència, L5 possible;
- conserva el nivell distributiu L1-L4 calculat amb confirmacions;
- si no, L1-L4.

## Propostes

### `createProposalDraft(input)`

Input mínim:

```ts
{
  title?: string;
  summary?: string;
  categoryId?: string;
}
```

Regles:

- fase `proposals` oberta;
- cap d’autoria per ronda;
- crea `draft`.

### `updateProposal(proposalId, input)`

Regles:

- autor o admin;
- no editable si merged/finalist/voting closed, excepte admin;
- crea entrada a `proposal_versions`;
- recalcula readiness.

### `linkProposalProblem(proposalId, problemId)`

Regles:

- autor/admin;
- problema dins el mateix cicle;
- recalcula prevalença vinculada i readiness.

### `submitProposalForReview(proposalId)`

Regles:

- fase `proposals` o `deliberation`;
- readiness pot ser incomplet, però es marca com submitted;
- admin després marca eligible/no eligible.

### `computeProposalReadiness(proposalId)`

Pot ser funció interna.

Retorna:

```ts
{
  completeFields: string[];
  missingFields: string[];
  linkedProblemPrevalenceCentres: number;
  antiVaguenessWarning: boolean;
  antiVaguenessReason?: string;
  isReady: boolean;
  isBallotEligible: boolean;
}
```

## Costos

### `calculateProposalCost(input)`

Input:

```ts
{
  proposalId: string;
  demandTierId: string;
  costModelType: CostModelType;
  parameters: Record<string, unknown>;
  assumptionVersionIds: string[];
  uncertaintyLevel: "low" | "medium" | "high";
  hiddenCostNote?: string;
  calculationNotes?: string;
}
```

Regles:

- usa funcions pures de `/lib/costing`;
- supòsits locked no es poden alterar;
- cada cost registra versions de supòsit;
- recalcula cost realism.

### `createCostAssumptionVersion(input)`

Admin.

Regles:

- no modificar versió antiga;
- crear nova versió;
- actualitzar `current_version_id`;
- audit log.

## Reptes

### `createChallenge(input)`

```ts
{
  proposalId: string;
  challengeType: ChallengeType;
  body: string;
}
```

Regles:

- fase `deliberation` oberta;
- unique user/proposal/type;
- no dades personals;
- moderació posterior possible;
- actualitza resum de revisió.

### `respondToChallenge(challengeId, response)`

Regles:

- autor de proposta o admin;
- resposta breu;
- visible públicament sense nom.

### `hideChallenge(challengeId, reason)`

Admin.

Regles:

- requereix motiu;
- audit log;
- conserva registre intern.

## Fusió

### `proposeMerge(input)`

```ts
{
  sourceProposalId: string;
  targetProposalId: string;
  publicRationale: string;
}
```

Regles:

- synthesiser/admin;
- fase `consolidation`;
- mateix cicle;
- no pot fusionar una proposta amb ella mateixa.

### `approveMerge(mergeId)`

Admin.

Regles:

- marca source com `merged`;
- assigna `merged_into`;
- registra log públic;
- no transfereix vots en MVP.

### `rejectMerge(mergeId, reason)`

Admin.

## Vot

### `saveDraftBallot(input)`

```ts
{
  allocations: Array<{ proposalId: string; points: number }>;
}
```

Regles:

- fase `budget_vote` oberta;
- propostes al ballot;
- suma <= 100;
- cap proposta > 40;
- pot guardar incomplet.

### `submitBallot(input)`

Mateix input.

Regles:

- suma exacta de 100 punts obligatòria;
- `points > 0` només;
- snapshot d’estrats;
- status `submitted`;
- bloquejat.

Decisió canònica: exigir exactament 100 punts en l’enviament final. Si no, el percentatge de punts disponibles es complica i alguns usuaris poden votar menys sense voler.

## Admin fases

### `openPhase(phase)`

Regles:

- admin/superadmin;
- tanca fase anterior si cal;
- metodologia locked si s’obre vot;
- registra `phase_events`;
- audit log.

### `closePhase(phase)`

Regles:

- admin/superadmin;
- no tancar vot si hi ha ballots en estat inconsistent;
- registra `phase_events`;
- audit log.

## Resultats

Les consultes de resultats han de ser només agregades.

### `getProposalResults(votingRoundId)`

Retorna:

```ts
{
  proposalId: string;
  totalPoints: number;
  activeVoters: number;
  percentAvailablePoints: number;
  votersWithPositiveAllocation: number;
  reach: number;
  costEstimate: number | null;
  pointsPerEuro: number | null;
  agreementByDimension: {
    stage?: AgreementDimensionResult;
    territory?: AgreementDimensionResult;
    profile?: AgreementDimensionResult;
  };
  consensusTier: ConsensusTier;
  mandateStrength: MandateStrength;
}
```

## API routes

### `/api/auth/[...nextauth]`

Auth.js.

### `/api/health`

Opcional per diagnòstic admin.

Resposta:

```json
{
  "ok": true,
  "db": "ok",
  "version": "..."
}
```

No exposar secrets ni dades internes.

## Validacions Zod compartides

Arxius recomanats:

```text
/lib/validation/problem.ts
/lib/validation/proposal.ts
/lib/validation/cost.ts
/lib/validation/challenge.ts
/lib/validation/vote.ts
/lib/validation/admin.ts
```

Exemple:

```ts
export const voteAllocationSchema = z.object({
  proposalId: z.string().uuid(),
  points: z.number().int().min(0).max(40),
});
```

## Errors visibles recomanats

- “La fase actual no permet aquesta acció.”
- “Ja has confirmat aquest problema.”
- “Aquesta proposta encara no és elegible per al vot.”
- “No pots assignar més de 40 punts a una mateixa proposta.”
- “La suma de punts no pot superar 100.”
- “Cal completar el perfil abans de participar.”
- “Aquest compte no pertany a un domini autoritzat.”
- “Aquesta acció ha quedat registrada al registre d’auditoria.”
