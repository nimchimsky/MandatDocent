# 11 — Costos, pressupost i trade-offs

## Objectiu

El sistema de costos no substitueix un estudi pressupostari oficial. Serveix per fer comparables les demandes i evitar una llista de desitjos sense prioritats.

## Models de cost

### `zero_or_regulatory_cost`

Per mesures que no tenen cost pressupostari directe rellevant.

Exemples:

- modificar terminis administratius;
- simplificar un tràmit;
- canviar una instrucció;
- crear obligació de resposta.

Output:

```ts
{
  directBudgetCost: 0,
  teacherTimeSavedHours?: number
}
```

### `fixed_total_cost`

Una quantitat total estimada.

Inputs:

- annual cost;
- one-off cost;
- recurring cost.

### `per_centre`

```text
cost_per_centre × target_centres
```

### `per_student`

```text
cost_per_student × target_students
```

### `per_group`

```text
cost_per_group × target_groups
```

### `per_professional_fte`

```text
gross_annual_cost_per_fte × fte_per_centre × target_centres
```

### `per_hour`

```text
hourly_cost × hours × target_people_or_centres
```

### `per_square_meter`

```text
cost_per_m2 × estimated_m2
```

### `per_unit_or_item`

```text
unit_cost × units_per_centre × target_centres
```

### `mixed_model`

Per casos amb suma de submodels.

Exemple reducció de ràtios:

```text
additional_groups × teacher_fte_cost + classroom_space_costs + equipment_costs
```

## Sortida comuna d’un càlcul

```ts
type CostEstimate = {
  estimatedAnnualCostEur: number;
  estimatedOneOffCostEur: number;
  estimatedFirstYearCostEur: number;
  estimatedRecurringYearlyCostEur: number;
  uncertaintyLevel: "low" | "medium" | "high";
  calculationNotes: string;
  hiddenCostNote?: string;
}
```

## Supòsits de cost

Els supòsits són una taula compartida i versionada.

Exemples:

- cost brut anual docent FTE;
- cost brut anual TIS/TEI;
- cost brut anual educador/a social;
- cost d’una aula adaptada;
- cost d’un sensor de qualitat de l’aire;
- cost d’intervenció climàtica per m²;
- cost d’un portàtil/equip;
- cost d’una hora de formació/coordinació.

## Supòsits bloquejats

Si `locked = true`:

- l’autor no pot canviar el valor;
- pot afegir una nota explicant per què el seu cas podria diferir;
- admins poden crear nova versió;
- cada proposta conserva la versió usada.

## Cost realism summary

Cada proposta ha de mostrar:

- model de cost;
- incertesa;
- cost recurrent vs puntual;
- nota de costos ocults;
- autoritat competent i encaix pressupostari;
- percentatge de l’envelope;
- cost per unitat afectada.

Exemple:

> Cost recurrent: 42 M€/any. Incertesa mitjana. Cost per centre afectat: 65.000 €/any. Representa el 21% de l’envelope realista definit per al procés. Inclou personal però no resol completament espais ni coordinació.

## Budget envelope

Variables:

- `BUDGET_ENVELOPE_EUR`;
- `BUDGET_ENVELOPE_AUSTERE_EUR`;
- `BUDGET_ENVELOPE_AMBITIOUS_EUR`;
- `BUDGET_ENVELOPE_MEANING`.

La documentació i UI han de deixar clar què significa l’envelope. No és “tot el pressupost d’Educació”, sinó una quantitat política de referència.

## Running total durant el vot

Quan l’usuari assigna punts, la UI pot mostrar:

- cost estimat de les propostes seleccionades;
- % de l’envelope;
- avís si excedeix envelope;
- comparació entre demanda completa i mínima viable.

No ha de bloquejar votar propostes que excedeixin envelope. Ha de fer visible el trade-off.

## Opportunity cost

Per propostes cares, mostrar equivalents humans:

```text
Aquest cost equival aproximadament a:
- X professionals de suport FTE
- Y intervencions climàtiques d’aula
- Z hores de formació/coordinació
```

Els equivalents s’han de calcular amb supòsits bloquejats.

## Full demand vs minimum viable demand

Cada tier té el seu cost.

Exemple:

- demanda completa: un educador social a cada centre públic;
- mínima viable: un educador social als centres d’alta complexitat de més de X alumnes.

A l’informe final, la mínima viable és clau per negociar.

## Cost zero com a via pròpia

Les propostes zero-cost/regulatòries no competeixen directament amb les costoses. Formen la “via de cost zero”:

- útil per aconseguir victòries ràpides;
- credibilitza el procés;
- no consumeix envelope;
- pot demostrar voluntat institucional immediata.

## Notes de prudència

Cal evitar:

- falses precisions;
- decimals innecessaris;
- costos sense incertesa;
- costos sense supòsits;
- comparar costos de diferent abast sense cost per unitat;
- confondre cost anual amb cost de primer any.

## Tests obligatoris

Funcions de cost a testejar:

- `calculatePerProfessionalFteCost`
- `calculatePerUnitOrItemCost`
- `calculatePerSquareMeterCost`
- `calculateMixedClassSizeReductionCost`
- `calculateZeroOrRegulatoryCost`
- `calculateEnvelopeShare`
- `calculateOpportunityCostEquivalents`
