# 02 — Abast de l’MVP i millores del prompt

## Abast funcional de l’MVP

L’MVP ha de cobrir el cicle complet, però amb una implementació deliberadament simple:

1. **Fase Problemes**
   - crear problema;
   - confirmar que passa al meu centre;
   - calcular prevalença per centres, comarques, serveis territorials i perfils;
   - mostrar nivell d’evidència L1–L5.

2. **Fase Propostes**
   - crear esborrany de proposta;
   - vincular-la a un o més problemes;
   - definir demanda completa i demanda mínima viable;
   - indicar autoritat competent;
   - estimar costos amb models compartits;
   - veure readiness panel.

3. **Fase Deliberació i repte**
   - reptes tipificats;
   - resposta de l’autor;
   - resum de revisió;
   - moderació bàsica.

4. **Fase Consolidació**
   - proposta de fusió per sintetitzadors;
   - aprovació d’admin;
   - registre públic de justificació;
   - proposta fusionada visible com a arxivada.

5. **Fase Vot pressupostari**
   - 100 punts per participant;
   - màxim 40 punts per proposta;
   - només finalistes elegibles;
   - resultat agregat.

6. **Fase Informe final**
   - informe HTML imprimible;
   - blocs de legitimitat, febleses, via cost zero, paquet costed, via de consens i blocs de negociació.

7. **Fase Seguiment**
   - taula pública de resposta institucional;
   - estat per demanda;
   - edició per admin.

## Fora d’abast de l’MVP

No s’han d’implementar en v1:

- app mòbil nativa;
- IA per fusionar propostes;
- IA per generar reptes;
- pujades de fitxers;
- generació real de PDF;
- notificacions per correu;
- fòrums amb fils;
- BI avançat;
- analítica de pagament;
- multilingüisme;
- marca sindical o de partit.

## Millores proposades sobre el prompt original

El prompt és molt potent, però per convertir-lo en implementació cal concretar alguns punts.

### 1. Afegir entitats de cicle i ronda

El prompt parla de `round_id` i de fases, però no explicita prou una taula de cicles o rondes. Cal afegir:

- `process_cycles`: un procés complet, per exemple “Mandat 2026 pressupostos”.
- `voting_rounds`: la ronda pressupostària associada a un cicle.
- `phase_events`: historial d’obertura/tancament de fases.

Això evita que l’app quedi lligada a una sola campanya.

### 2. Separar estat de proposta i elegibilitat

No convé que `status` ho signifiqui tot. Cal separar:

- `lifecycle_status`: draft, submitted, under_review, deliberation, consolidated, finalist, archived, merged;
- `readiness_status`: incomplete, ready, blocked;
- `ballot_eligibility_status`: eligible, incomplete, low_problem_prevalence, merged, admin_blocked, out_of_scope.

Això facilita filtres i auditories. Els valors definitius d’aquests enums són a `data/enums.json` (`lifecycleStatus`, `readinessStatus`, `ballotEligibilityStatus`).

### 3. Els agregats no han de recalcular-se sempre en viu

Per a l’MVP petit es poden calcular en SQL en temps real. Però cal documentar que alguns valors poden cachejar-se:

- prevalença de problemes;
- readiness;
- mètriques de consens;
- dashboard de representativitat.

Recomanació: començar amb funcions SQL i vistes; afegir taules cache només si el rendiment ho demana.

### 4. Les restriccions de vot necessiten trigger

PostgreSQL no pot garantir “la suma de punts per votant <= 100” amb un simple `CHECK`, perquè depèn de diverses files. Cal:

- `CHECK(points BETWEEN 0 AND 40)` a `vote_allocations`;
- trigger transaccional que impedeixi superar 100 punts per ballot mentre s’edita;
- trigger o validació transaccional que exigeixi exactament 100 punts quan el vot passa a `submitted`;
- constraint única `(voter_id, voting_round_id)` a `votes`.

Decisió canònica per a l’MVP: els esborranys poden sumar menys de 100, però l’enviament final ha de sumar exactament 100 punts.

### 5. Definir millor la privacitat de l’autoria

El prompt diu que no es mostrin noms públicament. Cal decidir:

- públic: cap nom d’autor;
- admin: pot veure dades mínimes només quan calgui moderar;
- export/informe: mai inclou dades personals.

### 6. Afegir rate limiting simple

Sense serveis externs, es pot implementar un rate limit bàsic per DB:

- màxim problemes per usuari i dia;
- màxim reptes per usuari i hora;
- màxim intents de confirmació redundants;
- registre d’accions sospitoses.

Això no és una solució anti-atac perfecta, però evita abusos bàsics.

### 7. Fer explícita la propietat pública dels centres

La plataforma s’adreça a educació pública. El dataset oficial pot contenir centres públics, concertats i privats. Cal importar-ho tot o només públics?

Decisió recomanada per MVP:

- importar tots els centres amb `ownership`;
- per defecte, procés restringit a centres públics;
- deixar configuració perquè un pilot pugui incloure altres titularitats si l’operador ho decideix.

### 8. Afegir “methodology freeze”

La metodologia no només ha d’estar publicada; durant una votació oberta ha de quedar congelada:

- `methodology_version_id`;
- `locked_at`;
- hash del contingut;
- canvis posteriors només per a la ronda següent.

L’obertura del vot pressupostari ha de fallar si el cicle no té una metodologia bloquejada.

### 9. Evitar dependència de “latest stable” dins el prompt d’agent

Per implementar amb agent, és millor demanar:

- consultar versions estables en el moment de crear el projecte;
- fixar versions a `package.json`;
- documentar versions exactes al README.

### 10. Clarificar què és “centre-normalised view”

La vista normalitzada per centre no pot substituir el recompte individual. Ha de ser:

- una visualització alternativa;
- clarament etiquetada;
- mai el resultat canònic.

## Definició d’MVP realista

Un MVP realista ha de ser complet en el cicle, però modest en profunditat:

- formularis suficients, no perfectes;
- dashboard útil, no BI avançat;
- algoritmes transparents, no sofisticats;
- admin robust, no hiperautomatitzat;
- informe imprimible, no PDF maquetat;
- dades oficials importables, no sistema de dades complex.

## Producte v1.1 recomanat

Després de l’MVP:

- millora de detecció de duplicats amb embeddings locals o servei opcional;
- export CSV/JSON de resultats agregats;
- dashboard territorial més complet;
- invitacions per claustre;
- mode offline per recollida en paper i càrrega posterior;
- comparació entre cicles;
- historial de resposta institucional per demanda.
