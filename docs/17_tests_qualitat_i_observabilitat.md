# 17 — Tests, qualitat i observabilitat

## Objectiu

L’MVP ha de ser fiable en allò crític:

- identitat;
- vot;
- càlculs de consens;
- costos;
- evidència;
- privacitat;
- elegibilitat.

## Tests unitaris obligatoris

### `/lib/costing`

Casos:

- FTE amb 0 centres;
- FTE amb 1 centre;
- FTE amb decimals;
- unit/item;
- m²;
- mixed model;
- zero/regulatory;
- envelope share;
- opportunity cost.

### `/lib/evidence`

Casos:

- L1 una confirmació;
- L2 dues persones mateix centre;
- L3 diversos centres mateix territori;
- L4 diversos territoris i perfils;
- L5 amb evidència verificada;
- evidència no verificada no puja a L5.
- L5 conserva i mostra el nivell distributiu L1-L4.

### `/lib/consensus`

Casos:

- intensitat;
- reach;
- stratum reach;
- estrats ignorats per massa pocs votants;
- evenness ratio;
- dimensió insufficient data;
- consens ampli;
- ampli però esbiaixat;
- faccional;
- claim level.

### `/lib/readiness`

Casos:

- proposal buida;
- proposal completa;
- zero-cost sense minimum viable;
- anti-vaguesa;
- baixa prevalença;
- autoritat estat warning.

## Tests d’integració

- login domini permès;
- login domini no permès;
- onboarding complet;
- crear problema;
- confirmar problema duplicat rebutjat;
- crear proposta;
- link problema;
- readiness recalculat;
- votar amb >100 rebutjat;
- enviar vot final amb <100 rebutjat;
- votar amb >40 en una proposta rebutjat;
- ballot duplicat rebutjat;
- fusió aprovada canvia estat;
- challenge duplicat per tipus rebutjat.

## Tests end-to-end recomanats

Amb Playwright:

1. participant crea problema;
2. altre participant confirma;
3. participant crea proposta;
4. admin marca eligible;
5. s’obre vot;
6. participant vota;
7. resultats mostren agregats;
8. informe no mostra dades personals.

## Tests de privacitat

Verificar que pàgines públiques no contenen:

- emails;
- noms d’usuari;
- ids de votants;
- ballots individuals;
- dades admin privades.

També cal provar que els resultats públics suprimeixen cel·les d’estrat amb menys de `PUBLIC_MIN_CELL_COUNT`.

## Qualitat de codi

- TypeScript strict;
- ESLint;
- Prettier;
- no errors de build;
- no `console.log` en producció excepte logs controlats;
- components petits;
- domini separat de UI.

## Observabilitat mínima

Sense serveis externs de pagament.

Incloure:

- logs d’import;
- audit logs;
- pàgina admin diagnostics;
- health check;
- errors capturats a logs de Vercel.

## Dades seed de test

El seed ha d’incloure:

- superadmin;
- admin;
- participants;
- centres;
- problemes;
- confirmacions;
- propostes;
- supòsits de cost;
- reptes;
- una ronda de vot tancada d’exemple.

Totes les dades d’exemple han d’estar marcades com a fictícies.

## Definition of Done tècnica

Una història no està acabada fins que:

- té validació Zod;
- té permís server-side;
- té estat d’error;
- té test si afecta domini crític;
- no exposa dades personals;
- actualitza logs si és acció admin;
- revalida pàgines afectades.
