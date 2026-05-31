# 13 — Panell admin i operacions

## Objectiu

El panell admin no és un CMS genèric. Serveix per conduir un procés col·lectiu amb traçabilitat.

## Seccions

### Dashboard

Widgets:

- fase actual;
- participants;
- centres representats;
- problemes actius;
- propostes per estat;
- propostes incompletes;
- propostes elegibles;
- propostes bloquejades per baixa prevalença;
- vots emesos;
- representativitat;
- territoris febles;
- reptes oberts per tipus;
- problemes L4+ sense proposta;
- alertes d’autoritat `estat`;
- alertes d’importació.

### Gestió de fases

Accions:

- obrir fase;
- tancar fase;
- veure historial;
- bloquejar metodologia en fase de vot;
- escriure nota pública opcional.

Cada canvi escriu audit log.

### Importació de centres

Accions:

- executar import fixture;
- executar import Socrata;
- veure errors;
- veure files insertades/actualitzades;
- correccions manuals;
- historial d’imports.

### Revisió de propostes

Filtres:

- incompletes;
- ready;
- baixa prevalença;
- autoritat estat;
- sense cost;
- sense indicador;
- amb reptes greus;
- fusionades.

Accions:

- marcar elegible;
- marcar no elegible amb raó pública;
- retornar a autor;
- suggerir millora;
- bloquejar per contingut sensible.

### Reptes

Accions:

- veure reptes per tipus;
- ocultar per abús/dades personals;
- marcar resolt;
- veure resposta de l’autor.

### Fusions

Accions:

- veure fusions proposades;
- aprovar;
- rebutjar;
- consultar target/source;
- escriure justificació.

### Supòsits de cost

Accions:

- veure supòsits;
- crear nova versió;
- bloquejar/desbloquejar;
- afegir font/nota;
- veure propostes que usen una versió.

### Usuaris i rols

Accions:

- cercar usuari;
- assignar admin/synthesiser;
- limitar synthesiser a comarca/servei;
- retirar rol;
- veure historial bàsic.

No ha de mostrar informació innecessària ni vots individuals.

### Resultats

Accions:

- recalcular;
- veure resultats agregats;
- veure dimensions amb dades insuficients;
- comparar raw vs centre-normalised;
- exportar agregats en futur.

### Generador d’informe

Accions:

- previsualitzar;
- generar;
- publicar;
- despublicar si cal;
- veure hash i versió metodològica.

### Seguiment

Accions:

- crear/editar estat per demanda;
- afegir resposta institucional;
- afegir evidència;
- actualitzar estat.

### Auditoria

Llistat de logs amb filtres:

- actor;
- acció;
- entitat;
- data;
- públic/privat.

## Suggeriment d’avanç de propostes

Al final de consolidació, el sistema pot suggerir finalistes segons:

- readiness completa;
- prevalença vinculada;
- cost transparent;
- categoria;
- diversitat territorial;
- diversitat d’etapa;
- reptes resolts;
- autoritat competent clara;
- zero-cost fast track.

Però l’admin decideix. Si fa override, cal motiu públic.

## Logs públics i privats

Algunes accions tenen motiu públic:

- fusió;
- no elegibilitat;
- override;
- ocultació de repte visible.

Altres poden tenir nota privada:

- sospita d’abús;
- incidència tècnica;
- dada personal eliminada.

## Operació d’un cicle

1. Configurar cicle.
2. Importar centres.
3. Configurar scope.
4. Configurar envelope.
5. Configurar metodologia i guarantor.
6. Obrir problemes.
7. Fer outreach als territoris febles.
8. Obrir propostes.
9. Detectar problemes sense proposta.
10. Obrir deliberació.
11. Consolidar.
12. Revisar finalistes.
13. Bloquejar metodologia.
14. Obrir vot.
15. Tancar vot.
16. Revisar resultats.
17. Generar informe.
18. Obrir seguiment.
