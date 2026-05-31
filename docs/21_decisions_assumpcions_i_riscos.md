# 21 — Decisions, assumpcions i riscos

## Decisions preses en aquesta documentació

### 1. Nom canònic

Es fa servir **Mandat Docent** perquè és el nom del prompt adjunt. La menció “Mandat d’ocell” s’interpreta com a error de dictat o variant no intencionada.

### 2. Afegir `process_cycles` i `voting_rounds`

El prompt parla de rondes i fases, però per mantenir historial i permetre més d’un cicle calen entitats explícites.

### 3. Exigir 100 punts exactes en vot final

El prompt diu que cada participant rep 100 punts i pot distribuir-los. Per claredat de resultats, l’enviament final exigeix exactament 100. Esborranys poden tenir menys.

### 4. Càlculs transparents abans que sofisticats

No s’afegeixen models d’IA, embeddings ni clustering automàtic. Les fusions són manuals i auditades.

### 5. Dades de vot amb snapshot

El perfil/centre d’un usuari pot canviar. Per tant, cada vot conserva snapshot d’estrats en el moment d’enviar-se.

### 6. Importar tots els centres però filtrar públics per defecte

El dataset pot contenir diferents titularitats. L’app conserva titularitat i el procés pot restringir-se a públics o scope definit.

### 7. Readiness com a cache recalculable

Es pot guardar a `proposal_readiness` per rendiment, però la font real són els camps de proposta, problemes i costos.

### 8. Triggers per integritat de vot

La suma de punts no es pot garantir amb `CHECK`. Cal trigger.

### 9. Pàgina metodologia bloquejada durant vot

S’afegeix `methodology_versions` amb hash i `locked_at`.

### 10. Sense autors públics

Per coherència amb privacitat i neutralitat, propostes i reptes no mostren nom d’autor.

### 11. Historial de fases separat de l’estat actual

`phases` guarda l’estat vigent de cada fase dins un cicle. `phase_events` conserva l’historial immutable d’obertures, tancaments i reobertures.

### 12. L5 no substitueix el nivell distributiu

Un problema documentat pot ser L5, però l’app també conserva el seu nivell distributiu L1-L4 per no confondre documentació amb extensió territorial o professional.

## Assumpcions

- El procés s’adreça principalment a professionals de l’educació pública catalana.
- La majoria tindran compte `xtec.cat`.
- L’equip operador pot obtenir o definir un garant metodològic.
- L’equip operador pot definir un envelope pressupostari realista abans d’obrir vot.
- Els imports de cost inicials seran aproximats i revisables.
- El volum inicial és assumible amb consultes SQL simples.
- No cal sistema multiorganització en MVP.

## Riscos de producte

### Participació insuficient

Risc: la representativitat baixa pot deslegitimar el procés.

Mitigació:

- scoped pilot;
- dashboard honest;
- kit de claustre;
- “on som febles” per orientar outreach.

### Captura d’agenda

Risc: grups organitzats creen moltes propostes.

Mitigació:

- cap per autor;
- problemes abans de propostes;
- gate de prevalença;
- consolidació oberta.

### Propostes massa vagues

Mitigació:

- readiness;
- anti-vaguesa;
- reptes tipificats;
- demanda mínima viable;
- autoritat competent.

### Costos atacables

Mitigació:

- supòsits versionats;
- incertesa visible;
- disclaimer;
- cost per unitat;
- hidden costs.

### Resultats massa complexos

Mitigació:

- explicar mètriques;
- no col·lapsar-ho tot en un score;
- mostrar tres vies separades.

## Riscos tècnics

### Google OAuth i dominis

Pot ser confús si alguns professionals no tenen correu dels dominis previstos.

Mitigació:

- dominis configurables;
- pàgina d’error clara;
- possibilitat futura de validació alternativa.

### Dataset oficial canvia

Mitigació:

- validació d’esquema;
- fixture;
- fallada clara;
- logs.

### Constraints de vot

Mitigació:

- tests d’integració;
- triggers;
- transaccions.

### Rendiment de resultats

Mitigació:

- índexs;
- paginació;
- agregats SQL;
- caches futures.

## Riscos ètics

### Dades sensibles en textos oberts

Mitigació:

- avisos;
- moderació;
- no uploads;
- logs.

### Sobreclaiming

Mitigació:

- claim levels;
- representativitat;
- dimensions insuficients.

### Percepció partidista

Mitigació:

- neutralitat visual;
- metodologia pública;
- garant independent;
- cap marca sindical.

## Decisions pendents abans de construir

1. Nom definitiu: Mandat Docent o una altra marca.
2. Scope inicial: Catalunya o pilot.
3. Envelope pressupostari realista.
4. Garant metodològic.
5. Thresholds exactes de consens.
6. Política de titularitat de centres.
7. Llindar concret de `PUBLIC_MIN_CELL_COUNT` per publicació d’estrats petits.
8. Qui opera el procés i qui pot ser admin.
9. Calendari concret de fases.
10. Text legal de privacitat.
