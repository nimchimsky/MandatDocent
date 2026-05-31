# 19 — Pla de desenvolupament i backlog

## Estratègia

Construir per vertical slices, no per capes infinites. Cada fase ha de deixar una part usable.

## Sprint 0 — Fonaments

Objectiu: projecte desplegable.

Tasques:

- crear Next.js + TypeScript;
- Tailwind + components;
- Drizzle + Neon;
- Auth.js + Google;
- schema inicial;
- seed;
- layout públic/admin;
- permisos base;
- README.

Definition of Done:

- deploy a Vercel;
- DB connectada;
- login domini permès;
- admin bootstrap.

## Sprint 1 — Centres i perfils

Tasques:

- import fixture;
- import Socrata;
- taules centres/territoris;
- onboarding usuari;
- typeahead centre;
- historial canvi perfil;
- representativitat bàsica.

## Sprint 2 — Problemes

Tasques:

- crear problema;
- confirmar problema;
- llista filtrable;
- evidence ladder;
- prevalença per centres;
- “problemes sense proposta” placeholder;
- moderació bàsica.

## Sprint 3 — Propostes i readiness

Tasques:

- esborrany proposta;
- camps complets;
- vincular problemes;
- demand tiers;
- readiness panel;
- anti-vaguesa;
- autoria cap;
- gate de prevalença.

## Sprint 4 — Costos

Tasques:

- cost assumptions;
- cost versions;
- models de cost;
- proposal costs;
- cost realism;
- opportunity cost;
- tests de costing.

## Sprint 5 — Reptes i deliberació

Tasques:

- challenge types;
- crear repte;
- respondre;
- ocultar;
- resum revisió;
- logs.

## Sprint 6 — Consolidació

Tasques:

- rols synthesiser;
- proposar fusió;
- aprovar/rebutjar;
- estat merged;
- historial públic.

## Sprint 7 — Vot

Tasques:

- voting round;
- ballot proposals;
- allocator 100 punts;
- constraints;
- submit;
- snapshots estrats;
- tests DB trigger.

## Sprint 8 — Resultats i consens

Tasques:

- intensitat;
- reach;
- agreement;
- consensus tiers;
- mandate strength;
- points per euro;
- resultats per categoria/territori;
- centre-normalised view.

## Sprint 9 — Informe i seguiment

Tasques:

- HTML report;
- print CSS;
- mandate blocks;
- final report table;
- government response tracker;
- public seguiment.

## Sprint 10 — Hardening

Tasques:

- tests E2E;
- revisió privacitat;
- accessibilitat;
- buits UI;
- performance;
- production checklist;
- documentació final.

## Backlog funcional prioritzat

### Must have

- auth domini;
- perfil + centre;
- import centres;
- problem confirmation;
- proposal readiness;
- costing;
- challenges;
- voting;
- consensus;
- report;
- tracker.

### Should have

- centre-normalised view;
- metodologia lock;
- process cycles;
- admin diagnostics;
- print kit de claustre;
- rate limit simple.

### Could have

- exports CSV;
- gràfics més rics;
- invitacions;
- comparació de cicles;
- mode paper import.

### Won’t have v1

- IA;
- app mòbil;
- PDF real;
- fitxers;
- notificacions;
- BI avançat.

## Riscos de calendari

- import dataset oficial;
- Auth.js amb Google i dominis;
- triggers de vot;
- UI del vot accessible;
- mètriques de consens;
- informe final complet.

## Recomanació de desenvolupament

No començar pel panell admin complet. Començar per un flux end-to-end mínim:

1. login;
2. perfil;
3. problema;
4. proposta;
5. admin marca elegible;
6. vot;
7. resultats;
8. informe simple.

Després enriquir.
