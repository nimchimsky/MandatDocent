# Prompt de revisió de codi

Revisa el repositori de Mandat Docent com a arquitecte full-stack, especialista en seguretat i civic-tech. Comprova especialment:

1. Que l’app no sigui una simple web de votacions.
2. Que el model de problemes i prevalença per centres funcioni.
3. Que les propostes estiguin vinculades a problemes.
4. Que el readiness panel sigui real i no cosmètic.
5. Que els costos usin supòsits versionats.
6. Que els locked assumptions no es puguin sobreescriure.
7. Que el vot tingui constraints DB reals.
8. Que no es puguin emetre dos vots per ronda.
9. Que no s’exposin dades personals en pàgines públiques.
10. Que consens, reach i intensitat no es col·lapsin en un score opac.
11. Que el dashboard de representativitat sigui honest.
12. Que l’informe final no contingui dades personals.
13. Que totes les accions admin escriguin audit log.
14. Que l’UI sigui catalana, accessible i usable en mòbil.
15. Que no hi hagi serveis externs no justificats.

Retorna:

- errors crítics;
- riscos;
- millores;
- fitxers afectats;
- tests que falten;
- recomanació go/no-go.
