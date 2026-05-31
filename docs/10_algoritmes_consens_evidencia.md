# 10 — Algoritmes de consens i evidència

## Objectiu

Els algoritmes han de ser:

- transparents;
- calculables amb SQL;
- explicables en una pàgina pública;
- no manipulables per tuning ocult;
- separats per dimensions.

## Escala d’evidència de problemes

### Inputs

Per a cada problema:

- confirmacions;
- centres diferents;
- màxim de confirmacions dins un mateix centre;
- màxim de centres diferents dins una mateixa comarca o servei territorial;
- comarques diferents;
- serveis territorials diferents;
- perfils professionals diferents;
- existència de documentació;
- verificació admin de documentació.

La documentació verificada no ha d’esborrar el senyal distributiu. Cal conservar:

- `distribution_evidence_level`: L1-L4 calculat només amb confirmacions;
- `evidence_level`: L1-L4 si no hi ha documentació verificada, o `L5_documented` si n’hi ha.

### Nivells

Els valors d’enum canònics són a `data/enums.json` (`evidenceLevel`).

| Nivell (enum) | Nom | Criteri recomanat |
|---|---|---|
| `L1_reported` | Reportat | 1 o més confirmacions |
| `L2_confirmed_centre` | Confirmat al centre | 2 o més persones del mateix centre confirmen |
| `L3_territorial_pattern` | Patró territorial | 3 o més centres diferents dins una mateixa comarca o servei territorial |
| `L4_systemic` | Sistèmic | 2 o més serveis territorials, 2 o més perfils professionals i 5 o més centres diferents |
| `L5_documented` | Documentat | Té almenys L1 i evidència documental verificada per admin; s’ha de mostrar juntament amb el nivell distributiu L1-L4 |

Si un problema no arriba a L1 (cap confirmació) no té nivell d’evidència (`null`) encara que tingui text d’evidència pendent.

### Pseudocodi

```ts
type EvidenceLevel =
  | "L1_reported"
  | "L2_confirmed_centre"
  | "L3_territorial_pattern"
  | "L4_systemic"
  | "L5_documented";

function computeEvidenceLevel(stats: ProblemStats): EvidenceLevel | null {
  const hasReport = stats.confirmations >= 1;
  const confirmedSameCentre = stats.maxConfirmationsInOneCentre >= 2;
  // 3 o més centres diferents concentrats en una mateixa comarca o servei.
  const territorialPattern = stats.maxDistinctCentresInOneTerritory >= 3;
  const systemic =
    stats.distinctServices >= 2 &&
    stats.distinctProfessionalProfiles >= 2 &&
    stats.distinctCentres >= 5;

  let base: EvidenceLevel | null = null;

  if (hasReport) base = "L1_reported";
  if (confirmedSameCentre) base = "L2_confirmed_centre";
  if (territorialPattern) base = "L3_territorial_pattern";
  if (systemic) base = "L4_systemic";
  if (base !== null && stats.documentedEvidenceVerified) return "L5_documented";

  return base;
}
```

Nota: els thresholds es poden ajustar en metodologia, però s’han de publicar abans del vot. Quan el retorn és `L5_documented`, la UI i l’informe també han de mostrar el `distribution_evidence_level`, per exemple “L2 confirmat al centre + documentat”.

## Prevalença de problema

La prevalença principal és:

```text
distinct_centres_confirming_problem
```

No és:

- nombre total de clics;
- nombre de comentaris;
- longitud de la descripció;
- popularitat de la proposta vinculada.

## Gate de prevalença per proposta

Una proposta només pot arribar al ballot si els problemes vinculats superen:

```text
BALLOT_MIN_PROBLEM_PREVALENCE_CENTRES
```

Càlcul recomanat:

```ts
linkedProblemPrevalenceCentres =
  countDistinctCentresAcrossAllLinkedProblems(proposalId)
```

Cal evitar doble comptar el mateix centre si confirma dos problemes vinculats a la mateixa proposta.

## Vot pressupostari

Cada votant té 100 punts.

Restriccions:

- total d’esborrany <= 100;
- total final submitted = 100;
- màxim 40 per proposta;
- una sola ballot submitted per ronda.

## Tres números per proposta

### 1. Intensitat

```text
intensity = SUM(points allocated to proposal)
```

També:

```text
percent_available_points = total_points / (active_voters * 100)
```

### 2. Reach

```text
reach = voters_who_allocated_more_than_0 / active_voters
```

### 3. Agreement / bridging

Per dimensió:

```text
stratum_reach(p, s) =
  voters_in_stratum_s_who_funded_p / active_voters_in_stratum_s
```

S’ignoren estrats amb menys de `CONSENSUS_MIN_STRATUM_VOTERS`.

En publicació pública també s’ha d’aplicar supressió de cel·les petites: si un estrat agregat pot identificar poques persones o centres, es mostra com “dades insuficients” encara que internament existeixi el càlcul.

Per dimensió:

```text
evenness_ratio = min(stratum_reach) / max(stratum_reach)
```

Si `max_reach = 0`, agreement = 0.

Si hi ha massa pocs estrats qualificats, la dimensió queda com `insufficient_data`.

## Dimensions d’estrat

### Stage

Derivada del perfil:

- primary;
- secondary;
- fp;
- special_regime;
- adults;
- support_or_other.

### Territory

Servei territorial educatiu.

### Profile group

Agrupació recomanada:

- docent;
- orientació;
- suport educatiu;
- educació social;
- administració/serveis;
- altres.

## Resultat per dimensió

```ts
type AgreementDimensionResult = {
  dimension: "stage" | "territory" | "profile";
  status: "ok" | "insufficient_data";
  minReach: number | null;
  maxReach: number | null;
  evennessRatio: number | null;
  strata: Array<{
    stratumId: string;
    label: string;
    activeVoters: number;
    votersFundingProposal: number;
    reach: number;
    qualifies: boolean;
  }>;
}
```

## Tiers de consens

Valors d’enum canònics a `data/enums.json` (`consensusTier`):

| Etiqueta visible (ca) | Valor enum |
|---|---|
| Consens ampli | `broad_consensus` |
| Ampli però esbiaixat | `broad_but_biased` |
| Faccional | `factional` |
| Dades insuficients | `insufficient_data` |

Thresholds recomanats inicials:

```json
{
  "overallReachBroad": 0.25,
  "agreementEvennessBroad": 0.55,
  "overallReachHighButBiased": 0.30,
  "factionalMaxSingleDimensionConcentration": 0.75
}
```

### Consens ampli

- reach global >= `overallReachBroad`;
- totes les dimensions qualificades tenen `evennessRatio >= agreementEvennessBroad`;
- cap dimensió important queda totalment sense dades.

### Ampli però esbiaixat

- reach global alt;
- falla una dimensió d’acord;
- exemple: molt fort a secundària però feble a primària.

### Faccional

- suport concentrat en un estrat;
- reach global baix o very uneven.

### Dades insuficients

- pocs votants o pocs estrats qualificats.

## Força de mandat

Combina:

- consensus tier;
- representativitat global del procés;
- cost complet;
- nivell distributiu del problema;
- reach;
- intensity.

### Nivells

1. `exploratory_signal`
2. `sectorial_mandate`
3. `territorial_mandate`
4. `broad_professional_mandate`
5. `system_priority`

### Pseudocodi recomanat

```ts
function evidenceRank(level: EvidenceLevel | null): number {
  if (level === "L1_reported") return 1;
  if (level === "L2_confirmed_centre") return 2;
  if (level === "L3_territorial_pattern") return 3;
  if (level === "L4_systemic") return 4;
  if (level === "L5_documented") return 5;
  return 0;
}

function computeMandateStrength(input: MandateInput): MandateStrength {
  if (input.coverageLevel === "low") return "exploratory_signal";

  if (input.consensusTier === "factional") {
    if (input.strongWithinOneStageOrProfile) return "sectorial_mandate";
    return "exploratory_signal";
  }

  if (input.consensusTier === "broad_but_biased") {
    if (input.territoriesWithSupport >= 3) return "territorial_mandate";
    return "sectorial_mandate";
  }

  if (input.consensusTier === "broad_consensus") {
    if (
      evidenceRank(input.problemDistributionEvidenceLevel) >= 4 &&
      input.costed &&
      input.reach >= input.thresholds.systemPriorityReach &&
      input.intensityPercent >= input.thresholds.systemPriorityIntensity
    ) {
      return "system_priority";
    }
    return "broad_professional_mandate";
  }

  return "exploratory_signal";
}
```

## Cost-effectiveness

```text
points_per_euro = total_points / estimated_recurring_or_first_year_cost
```

Regles:

- per cost zero, no dividir per zero;
- mostrar com “cost zero/regulatori” i ordenar en via pròpia;
- per costos amb rang, calcular amb estimació central i mostrar incertesa.

## Vista centre-normalitzada

Objectiu: veure si el resultat depèn de centres molt grans.

Càlcul opcional:

```text
centre_normalised_points =
  average over centres of points allocated by voters in that centre
```

S’ha d’etiquetar com a vista alternativa, no com a resultat canònic.

## Evitar sobreinterpretació

La UI i l’informe han de dir:

- “aquest suport és fort dins l’abast del procés”;
- “aquesta dimensió no té prou dades”;
- “aquesta demanda és sectorial, no sistèmica”;
- “aquest cost és estimat, no certificat pressupostari”.
