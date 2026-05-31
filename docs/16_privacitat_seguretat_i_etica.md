# 16 — Privacitat, seguretat i ètica

## Principis

- Recollir només dades necessàries.
- No mostrar noms públicament.
- No mostrar vots individuals.
- No exposar dades personals en informe.
- Evitar que textos oberts continguin informació sensible d’alumnes o famílies.
- Fer servir identitat només per integritat i deduplicació.

## Dades personals recollides

Mínimes:

- email;
- nom Google intern;
- centre;
- perfil professional;
- rols;
- accions de participació.

No recollir:

- DNI;
- telèfon;
- adreça personal;
- dades d’alumnes;
- dades mèdiques;
- afiliació sindical;
- ideologia política.

## Textos oberts

Formularis amb avís obligatori:

> No incloguis noms d’alumnes, famílies ni dades mèdiques o identificables. Explica la situació de manera general i professional.

Afecta:

- problemes;
- evidència documentada;
- propostes;
- reptes;
- comentaris;
- notes admin públiques.

## Publicació

Públic pot veure:

- problemes;
- propostes;
- mètriques agregades;
- reptes anonimitzats;
- informe;
- seguiment.

Públic no pot veure:

- autor real;
- email;
- centre individual del votant;
- vot individual;
- noms de participants;
- logs privats.

Regla de publicació per estrats petits:

- no publicar cel·les agregades amb menys de `PUBLIC_MIN_CELL_COUNT` participants o centres;
- agrupar-les en “altres / dades insuficients”;
- no mostrar combinacions de filtres que permetin inferir el vot o autoria d’una persona concreta.

## Admin

Admin només veu dades necessàries.

No ha de veure vots individuals si no és imprescindible per depuració tècnica. Per defecte:

- taula agregada;
- estat de vot emès/no emès;
- no contingut detallat del vot per persona.

## Seguretat

### Auth

- Google OAuth;
- domini permès;
- sessió segura;
- secret fort;
- HTTPS obligatori en producció.

### Autorització

- checks server-side;
- no confiar en UI;
- rol a DB com a font de veritat;
- logs per accions privilegiades.

### Validació

- Zod;
- constraints DB;
- sanitització de text en render;
- longituds màximes.

### Rate limiting simple

Taula opcional `rate_limit_events`.

Regles inicials:

- problemes per usuari/dia;
- reptes per usuari/hora;
- intents de vot;
- imports admin.

## Moderació de contingut sensible

Admin pot ocultar contingut.

Ha de registrar:

- qui ho ha fet;
- què s’ha ocultat;
- motiu públic;
- nota privada opcional;
- data.

No s’ha d’esborrar físicament excepte obligació legal. Per MVP, soft delete.

## Amenaces

### Captura de vot

Mitigació:

- domini educatiu;
- un compte = un vot;
- unique `(user, round)`;
- max 40 punts per proposta.

### Captura d’agenda

Mitigació:

- cap d’autoria;
- gate de prevalença;
- problemes abans de propostes;
- síntesi oberta;
- reptes estructurats.

### Sobreafirmació

Mitigació:

- dashboard de representativitat;
- claim levels;
- “on som febles”;
- dimensions amb dades insuficients.

### Contingut sensible

Mitigació:

- avisos;
- moderació;
- no fitxers en v1;
- no dades personals en informe.

### Atacs tècnics bàsics

Mitigació:

- validació;
- rate limit simple;
- SQL parametrat via Drizzle;
- secrets a env;
- mínim de serveis externs.

## Retenció de dades

Definir política recomanada:

- mantenir dades agregades i informes;
- permetre desactivar usuari;
- conservar logs mínims per integritat;
- anonimitzar si cal en futur.

## Transparència

Pàgina de metodologia ha d’explicar:

- per què cal login;
- què es publica;
- què no es publica;
- com es calculen resultats;
- límits del procés.
