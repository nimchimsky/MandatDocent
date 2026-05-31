# 07 — Arquitectura d’informació i rutes

## Mapa públic

```text
/
 /problemes
 /problemes/[id]
 /propostes
 /propostes/[id]
 /resultats
 /representativitat
 /metodologia
 /seguiment
 /kit-claustre
 /informe
```

## Mapa participant

```text
/perfil
/les-meves-propostes
/les-meves-propostes/nova
/les-meves-propostes/[id]/edita
/vot
/vot/resum
```

## Mapa admin

```text
/admin
/admin/fases
/admin/centres
/admin/importacio-centres
/admin/problemes
/admin/propostes
/admin/propostes/[id]
/admin/reptes
/admin/fusions
/admin/categories
/admin/tags
/admin/costos
/admin/usuaris
/admin/rols
/admin/resultats
/admin/informe
/admin/seguiment
/admin/auditoria
/admin/diagnostics
```

## Pàgina Inici

Objectiu: explicar el producte i estat del procés.

Blocs:

1. hero:
   - “Convertim problemes compartits en demandes negociables”
   - fase actual;
   - data/finestra de decisió.
2. com funciona:
   - problemes;
   - propostes;
   - revisió;
   - vot;
   - mandat.
3. xifres:
   - participants;
   - centres representats;
   - problemes;
   - propostes;
   - finalistes.
4. abast:
   - Catalunya o pilot;
   - territoris inclosos.
5. CTA segons fase:
   - confirma problemes;
   - crea proposta;
   - participa al vot;
   - llegeix informe.
6. enllaços:
   - metodologia;
   - representativitat;
   - kit de claustre.

## Pàgina Problemes

Filtres:

- categoria;
- etapa;
- comarca;
- servei territorial;
- evidència L1–L5;
- “sense proposta vinculada”;
- text.

Cards:

- títol;
- categoria;
- centres confirmats;
- comarques;
- serveis territorials;
- perfil predominant;
- badge evidència;
- botó “Això també passa al meu centre”.

## Pàgina Detall Problema

Inclou:

- resum;
- descripció;
- dades de prevalença;
- distribució per territori/perfil;
- propostes vinculades;
- evidència documentada si n’hi ha;
- botó de confirmació;
- avís de privacitat.

## Pàgina Propostes

Filtres:

- categoria;
- etapa;
- cost model;
- autoritat competent;
- timeframe;
- estat;
- elegible/no elegible;
- consens;
- força de mandat;
- territori;
- text.

Cards:

- títol;
- resum;
- problemes vinculats;
- full demand;
- minimum viable demand;
- cost estimat;
- readiness;
- challenge summary;
- elegibilitat.

## Pàgina Detall Proposta

Seccions:

1. Resum executiu.
2. Problemes vinculats.
3. Demanda completa.
4. Demanda mínima viable.
5. Autoritat competent.
6. Costos i supòsits.
7. Cost realism.
8. Opportunity cost.
9. Impacte i indicador.
10. Readiness panel.
11. Reptes i respostes.
12. Resultats agregats si fase pública.
13. Historial de fusió si escau.

## Resultats

Vistes:

- ranking per punts totals;
- cost zero;
- punts per euro;
- consens ampli;
- força de mandat;
- categoria;
- territori;
- etapa;
- vista centre-normalitzada.

Cada vista ha d’explicar què mostra i què no mostra.

## Representativitat

Blocs:

- centres representats / centres dins scope;
- participants per servei territorial;
- participants per comarca;
- participants per perfil;
- participants per etapa;
- on som febles;
- quins estrats tenen dades insuficients;
- llegenda de com això limita les conclusions.

## Metodologia

Contingut:

- fases;
- identitat;
- problemes i prevalença;
- escala d’evidència;
- vot pressupostari;
- intensitat/reach/agreement;
- estrats;
- thresholds;
- claim levels;
- cost disclaimer;
- versió metodològica;
- garant metodològic;
- data de bloqueig.

## Kit de claustre

Pàgina imprimible amb:

- guia de 30 minuts;
- full d’identificació de problemes;
- plantilla de proposta;
- exemples de cost;
- explicació del procés;
- QR/link al web.

## Informe final

Pàgina HTML imprimible. Sense PDF en v1.

## Seguiment

Taula pública:

- demanda;
- autoritat competent;
- estat;
- última actualització;
- resposta institucional;
- evidència/enllaç;
- nota pública.
