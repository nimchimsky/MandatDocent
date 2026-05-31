# 20 — Acceptance criteria detallats

## Auth i perfil

- Usuari amb domini permès pot entrar.
- Usuari amb domini no permès rep error clar.
- Usuari nou ha de completar perfil.
- Centre es tria d’una llista importada.
- Canvi de centre/perfil queda registrat.
- Rols admin/superadmin es poden seedar.

## Centres

- Fixture local carrega centres.
- Import real fa upsert.
- Import no duplica.
- Import falla clarament si falten camps crítics.
- Admin pot veure historial d’imports.
- Scope afecta dashboards.

## Problemes

- Participant pot crear problema en fase correcta.
- No pot crear problema en fase tancada.
- Pot confirmar problema.
- No pot confirmar dues vegades el mateix problema.
- Prevalença compta centres diferents.
- Evidència L1–L5 es calcula.
- L5 exigeix evidència verificada.
- L5 mostra també el nivell distributiu L1-L4.
- Problemes poden filtrar-se per categoria/territori/evidència.

## Propostes

- Participant pot crear esborrany.
- Pot vincular problemes.
- Pot definir full demand i minimum viable demand.
- Zero-cost pot justificar que no aplica minimum viable.
- Readiness mostra camps pendents.
- Proposta amb baixa prevalença no és elegible.
- Proposta completa i amb prevalença pot ser elegible.
- Autoritat `estat` mostra advertiment.
- Cap d’autoria per ronda funciona.

## Costos

- Supòsits de cost existeixen i tenen versions.
- Supòsits locked no es poden sobreescriure per autor.
- Cost guarda versions de supòsits usades.
- Models de cost calculen valors esperats.
- Cost realism es mostra.
- Opportunity cost es mostra.
- Envelope es mostra.

## Reptes

- Participant pot crear repte tipificat durant deliberació.
- No pot repetir el mateix tipus per proposta.
- Autor pot respondre.
- Admin pot ocultar amb motiu.
- Resum de revisió es mostra.

## Fusió

- Synthesiser pot proposar fusió.
- Admin pot aprovar/rebutjar.
- Proposta font queda arxivada/fusionada.
- Proposta destí mostra fusió.
- Acció queda al log.

## Vot

- Només fase vote permet votar.
- Només propostes elegibles apareixen.
- Usuari té 100 punts.
- Cap proposta pot rebre >40.
- Suma >100 rebutjada.
- Enviament final amb menys de 100 punts rebutjat.
- Un usuari no pot enviar dos vots.
- Ballot submitted queda bloquejat.
- Snapshot d’estrats es desa.

## Resultats

- Només agregats.
- Mostra intensitat.
- Mostra reach.
- Mostra agreement per dimensió.
- Mostra consensus tier.
- Mostra mandate strength.
- Mostra points per euro si hi ha cost.
- Mostra centre-normalised view com a alternativa.
- No mostra emails ni noms.

## Representativitat

- Mostra centres representats.
- Mostra % dins scope.
- Mostra distribució per territori.
- Mostra distribució per perfil.
- Mostra “on som febles”.
- Indica dimensions amb dades insuficients.
- Suprimeix cel·les petites per evitar reidentificació.

## Metodologia

- Mostra regles de vot.
- Mostra fórmula de consens.
- Mostra escala d’evidència.
- Mostra thresholds.
- Mostra guarantor si configurat.
- Queda locked durant vot.

## Informe final

- HTML públic.
- Print CSS.
- Sense dades personals.
- Inclou legitimitat.
- Inclou febleses.
- Inclou cost zero.
- Inclou paquet costed.
- Inclou via consens.
- Inclou blocs de negociació.
- Inclou metodologia i disclaimer.

## Seguiment

- Admin pot actualitzar resposta.
- Públic veu estat.
- Estat inclou acceptada/parcial/rebutjada/sense resposta/implementada/promesa incomplerta.
- Canvis queden registrats.

## Seguretat i privacitat

- Accions admin requereixen rol.
- Validació Zod en mutacions.
- Constraints DB per vot i confirmacions.
- No dades personals públiques.
- Logs d’auditoria per accions crítiques.
