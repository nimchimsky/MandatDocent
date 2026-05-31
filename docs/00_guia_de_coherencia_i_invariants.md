# 00 — Guia de coherència i invariants

Aquest document és el mapa curt per mantenir coherent la resta del paquet. Si hi ha dubtes entre documents, aquestes regles tenen prioritat i s’han de reflectir després als documents específics.

## Fonts canòniques

| Àmbit | Font principal | Notes |
|---|---|---|
| Visió i principi de producte | `docs/01_resum_executiu_i_visio.md` | Defineix què és i què no és Mandat Docent. |
| Abast MVP | `docs/02_abast_mvp_i_millores_del_prompt.md` | Decideix què entra a v1 i què queda fora. |
| Arquitectura i stack | `docs/03_arquitectura_tecnica.md`, `docs/04_stack_i_decisions_tecnologiques.md` | Les versions concretes s’han de fixar en crear el projecte real. |
| Model de dades | `docs/08_model_de_dades.md` | Font principal de taules, constraints i triggers. |
| Enums | `data/enums.json` | Font canònica de valors interns. |
| Algoritmes | `docs/10_algoritmes_consens_evidencia.md` | Font principal de càlculs i thresholds. |
| Privacitat | `docs/16_privacitat_seguretat_i_etica.md` | Font principal per publicació, anonimització i retenció. |
| Criteris d’acceptació | `docs/20_acceptance_criteria_detallats.md` | Font principal per validar l’MVP. |

## Invariants de producte

1. El procés sempre separa prevalença del problema i suport a la solució.
2. La unitat de prevalença és el centre diferent, no el nombre de clics.
3. Una proposta finalista ha d’estar vinculada a problemes amb prevalença suficient.
4. El vot final exigeix exactament 100 punts enviats, amb un màxim de 40 per proposta.
5. Els resultats públics són agregats i amb supressió de cel·les petites quan calgui.
6. Cap autoria, email, vot individual o nota privada d’admin és pública.
7. La metodologia queda bloquejada abans d’obrir el vot pressupostari.
8. Els canvis de fase i decisions d’admin han de deixar rastre auditable.
9. Els costos són estimacions transparents, no certificacions pressupostàries.
10. L’informe final ha de declarar representativitat i febleses de mostra.

## Invariants tècnics

1. Mutacions principals via Server Actions, amb validació Zod i permisos server-side.
2. Integritat crítica també a DB: unicitat de confirmacions, unicitat de vot per ronda i triggers de punts.
3. Les dades històriques de vot guarden snapshot d’estrats del votant.
4. Els agregats poden cachejar-se, però han de ser recalculables des de dades font.
5. Els enums interns són en anglès; la UI visible és en català.
6. Els imports de centres són idempotents i registrats.
7. Les dades d’exemple han d’estar marcades com a fictícies o d’exemple.

## Decisions resoltes

| Tema | Decisió |
|---|---|
| Nom canònic | Mandat Docent. |
| Vot final | Exactament 100 punts en submit; esborranys poden tenir menys. |
| Proposta individual | Màxim 40 punts per proposta i votant. |
| L5 documentat | L5 és un indicador de documentació verificada; cal conservar també el nivell distributiu L1-L4. |
| Fases | Fases fixes, amb estat actual a `phases` i historial a `phase_events`. |
| Centres | Importar titularitat i restringir per defecte a centres públics en el procés. |
| Autoria | No pública; visible només a admin quan sigui necessari. |
| PDF | Fora d’abast v1; informe HTML imprimible. |

## Lectura recomanada per implementar

1. `docs/00_guia_de_coherencia_i_invariants.md`
2. `docs/01_resum_executiu_i_visio.md`
3. `docs/02_abast_mvp_i_millores_del_prompt.md`
4. `docs/03_arquitectura_tecnica.md`
5. `docs/08_model_de_dades.md`
6. `docs/09_contractes_server_actions_i_api.md`
7. `docs/10_algoritmes_consens_evidencia.md`
8. `docs/16_privacitat_seguretat_i_etica.md`
9. `docs/20_acceptance_criteria_detallats.md`

