# 06 — Fluxos d’usuari i fases

## Fases fixes

El procés no ha de ser hiperconfigurable. Les fases són fixes:

1. `problems`
2. `proposals`
3. `deliberation`
4. `consolidation`
5. `budget_vote`
6. `final_report`
7. `tracking`

## Regles per fase

| Fase | Participants | Admin |
|---|---|---|
| Problemes | crear i confirmar problemes | moderar, veure prevalença |
| Propostes | crear propostes, vincular problemes | revisar volum, detectar buits |
| Deliberació | reptes estructurats, millores | moderar, ajudar readiness |
| Consolidació | veure fusions proposades | aprovar fusions, finalistes |
| Vot pressupostari | votar amb 100 punts | monitoritzar participació |
| Informe final | consultar resultats | generar informe |
| Seguiment | consultar resposta | actualitzar resposta institucional |

## Flux 1: alta d’usuari

1. Usuari prem “Entra amb Google”.
2. Auth valida domini.
3. Si no té perfil:
   - tria perfil professional;
   - tria centre;
   - accepta avisos.
4. Entra al dashboard participant.

Errors:

- domini no permès;
- centre no trobat;
- perfil incomplet.

## Flux 2: crear problema

Disponible en fase `problems`.

1. Usuari prem “Comunica un problema”.
2. Omple:
   - títol;
   - descripció;
   - categoria;
   - etapa afectada;
   - àmbit territorial percebut;
   - observacions;
   - avís de no incloure dades personals.
3. Es desa el problema.
4. El creador queda com a primera confirmació si marca “també passa al meu centre”.
5. Es recalcula evidència.

Validacions:

- títol mínim;
- descripció no buida;
- categoria obligatòria;
- no pot crear massa problemes en poc temps.

## Flux 3: confirmar problema

Disponible en fase `problems`.

1. Usuari veu llista de problemes.
2. Prem “Això també passa al meu centre”.
3. DB comprova que no hagi confirmat abans.
4. Es desa `problem_confirmation`.
5. Es recalcula el recompte de centres.

La unitat clau no és el clic, sinó el centre diferent.

## Flux 4: crear proposta

Disponible en fase `proposals`.

1. Usuari prem “Crea proposta”.
2. Pot guardar esborrany amb pocs camps.
3. Per passar a revisió necessita:
   - títol;
   - problema vinculat;
   - mesura concreta;
   - autoritat competent;
   - cost;
   - impacte;
   - indicador.
4. Readiness panel mostra què falta.
5. Si supera gate de prevalença i camps, pot enviar-se.

## Flux 5: repte estructurat

Disponible en fase `deliberation`.

1. Participant obre proposta.
2. Tria tipus de repte:
   - cost infraestimat;
   - autoritat incorrecta;
   - empitjora equitat;
   - crea burocràcia;
   - massa vaga;
   - hi ha versió més barata;
   - conseqüència no prevista;
   - dificultat legal;
   - contraargument del Departament.
3. Escriu cos breu.
4. Autor pot respondre.
5. UI calcula resum de revisió.

## Flux 6: fusió

Disponible en fase `consolidation`.

1. Synthesiser proposa fusionar A dins B.
2. Escriu justificació.
3. Admin revisa.
4. Si aprova:
   - A queda `merged_into = B`;
   - A queda arxivada però visible;
   - B mostra “versió consolidada”;
   - log públic.
5. Els vots no es transfereixen automàticament en MVP.

## Flux 7: vot pressupostari

Disponible en fase `budget_vote`.

1. Usuari entra a `/vot`.
2. L’app mostra finalistes elegibles.
3. Usuari reparteix 100 punts.
4. Cap proposta pot rebre més de 40.
5. Pot guardar esborrany.
6. Quan envia:
   - queda bloquejat;
   - es desa snapshot d’estrats;
   - es calcula agregat.

Errors:

- més de 100 punts;
- menys de 100 punts en l’enviament final;
- proposta amb més de 40;
- proposta no elegible;
- fase tancada;
- usuari ja ha votat.

## Flux 8: informe final

Disponible en fase `final_report`.

1. Admin revisa mètriques.
2. Genera informe HTML.
3. Informe inclou:
   - legitimitat;
   - febleses;
   - cost zero;
   - paquet prioritari costed;
   - via de consens;
   - compromisos estructurals;
   - blocs per demanda.
4. Informe és públic i imprimible.
5. Cap dada personal.

## Flux 9: seguiment institucional

Disponible en fase `tracking`.

1. Admin obre demanda del mandat.
2. Assigna estat:
   - acceptada;
   - parcialment acceptada;
   - rebutjada amb motiu;
   - sense resposta;
   - implementada amb evidència;
   - promesa incomplerta.
3. Escriu nota i enllaç si escau.
4. Pàgina pública mostra taula.
