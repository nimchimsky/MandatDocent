# 12 — UX, UI, accessibilitat i disseny

## To general

Català, institucional, clar i directe. Sense infantilitzar. Sense estètica sindical ni de partit.

Valors visuals:

- netedat;
- confiança;
- transparència;
- dades comprensibles;
- bona lectura en mòbil i portàtil antic.

## Principis UX

### 1. Cada pàgina explica la seva funció

Evitar llistats sense context. Exemple:

> Aquesta llista ordena problemes per centres diferents que els confirmen. No és una enquesta d’opinió: és un mapa de prevalença.

### 2. Les mètriques no s’amaguen

No mostrar només un rànquing. Mostrar:

- punts;
- reach;
- consens;
- cost;
- representativitat;
- incertesa.

### 3. Els avisos són pedagògics

Exemples:

- “Aquesta proposta té molt suport a secundària però encara poc a primària.”
- “El cost és recurrent: caldria finançar-lo cada any.”
- “No hi ha prou dades en aquest territori per parlar de consens.”

### 4. Reduir fricció al problema, augmentar disciplina a la proposta

Crear/confirmar problema ha de ser fàcil.

Crear una proposta finalista ha de ser exigent.

## Components principals

### `PhaseBanner`

Mostra fase actual i què es pot fer.

### `EvidenceBadge`

Text + icona + color no exclusiu.

Exemples:

- L1 Reportat
- L2 Confirmat al centre
- L3 Patró territorial
- L4 Sistèmic
- L5 Documentat

### `ReadinessPanel`

Ha de mostrar:

- camps complets;
- camps pendents;
- gate de prevalença;
- advertiment anti-vaguesa;
- estat elegible/no elegible.

No ha de semblar un càstig. Ha de ser una guia de millora.

### `ConsensusMetricsCard`

Mostra:

- intensitat;
- reach;
- acord per dimensions;
- tier.

### `CostRealismCard`

Mostra cost de primer any, recurrent, incertesa, supòsits i % envelope.

### `OpportunityCostCard`

Comparacions humanes.

### `ChallengeSummary`

Resum de reptes:

- risc de cost;
- autoritat discutida;
- risc legal;
- versió mínima afegida;
- burocràcia potencial.

## Accessibilitat

Requisits:

- HTML semàntic;
- labels explícits;
- focus visible;
- navegació per teclat;
- contrast suficient;
- no transmetre informació només amb color;
- botons grans en mòbil;
- errors associats a camps;
- taules amb captions;
- pàgines imprimibles en blanc i negre.

## Mòbil

El vot pressupostari ha de funcionar sense drag-and-drop obligatori.

Patró recomanat:

- cada proposta amb stepper numèric;
- resum enganxat inferior amb punts restants;
- validació immediata;
- botó final clar.

## Portàtil antic

Evitar:

- animacions pesades;
- gràfics canvas complexos;
- bundles grans;
- dependència de JS per llegir contingut públic.

## Textos recomanats

### Avís de privacitat en formularis oberts

> No incloguis noms d’alumnes, famílies ni dades mèdiques o identificables. Explica la situació de manera general i professional.

### Avís de cost

> Aquesta és una estimació transparent basada en supòsits visibles. No és una certificació pressupostària oficial.

### Avís de consens

> El consens indica com es reparteix el suport entre perfils, etapes i territoris. No substitueix el recompte brut: l’acompanya.

### Avís de representativitat

> Aquest procés només pot afirmar amb força allò que la participació permet defensar. Per això mostrem també on som febles.

## Kit de claustre

Disseny print-first:

- màxim 4–6 pàgines;
- tipografia llegible;
- espai per escriure;
- QR gran;
- instruccions de 30 minuts;
- exemples de bona/mala proposta.

## Informe final

Disseny per ser llegit en 5 minuts:

1. titular;
2. legitimitat i febleses;
3. tres vies principals;
4. taules resum;
5. blocs de negociació;
6. annex.

Ha de tenir CSS d’impressió.
