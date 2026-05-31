# Documentació completa del projecte — Mandat Docent

**Data de generació:** 2026-05-30  
**Prompt font:** `source/mandat-docent-prompt-v2.md`  
**Hash SHA-256 del prompt font:** `6b9fe1f70fa3346b8c6509dca0b48f813599d01587586ce2e7158ae19343fe28`

Aquest paquet converteix el prompt original en una documentació de projecte completa i operativa. Està pensat perquè un equip de desenvolupament pugui entendre el producte, planificar-lo, implementar-lo, provar-lo, desplegar-lo i mantenir-lo sense haver de rellegir tota la conversa.

> Nota de nomenclatura: el missatge de petició diu “Mandat d’ocell”, però el prompt adjunt defineix clarament l’aplicació com **Mandat Docent**. Aquesta documentació adopta **Mandat Docent** com a nom canònic del projecte.

## Com llegir aquest paquet

1. Comença per `docs/00_guia_de_coherencia_i_invariants.md` per veure les decisions canòniques i els invariants.
2. Continua amb `docs/01_resum_executiu_i_visio.md`.
3. Llegeix `docs/02_abast_mvp_i_millores_del_prompt.md`.
4. Llegeix `docs/03_arquitectura_tecnica.md`, `docs/08_model_de_dades.md` i `docs/10_algoritmes_consens_evidencia.md` abans d’implementar.
5. Fes servir `prompts/implementation_agent_prompt.md` com a prompt final per a un agent de codi.
6. Fes servir `checklists/acceptance_checklist.md` per validar que l’MVP està complet.

## Estructura del paquet

```text
docs/
  00_guia_de_coherencia_i_invariants.md
  01_resum_executiu_i_visio.md
  02_abast_mvp_i_millores_del_prompt.md
  03_arquitectura_tecnica.md
  04_stack_i_decisions_tecnologiques.md
  05_rols_permisos_i_identitat.md
  06_fluxos_usuari_i_fases.md
  07_arquitectura_informacio_i_rutes.md
  08_model_de_dades.md
  09_contractes_server_actions_i_api.md
  10_algoritmes_consens_evidencia.md
  11_costos_pressupost_i_tradeoffs.md
  12_ux_ui_accessibilitat_i_disseny.md
  13_panell_admin_i_operacions.md
  14_informe_final_i_seguiment.md
  15_importacio_centres_i_dades_obertes.md
  16_privacitat_seguretat_i_etica.md
  17_tests_qualitat_i_observabilitat.md
  18_desplegament_neon_vercel_oauth.md
  19_pla_desenvolupament_i_backlog.md
  20_acceptance_criteria_detallats.md
  21_decisions_assumpcions_i_riscos.md
  22_glossari_i_taxonomia.md
  23_estrategia_governanca_i_legitimitat.md
diagrams/
  architecture_overview.mmd
  phase_flow.mmd
  data_model_core.mmd
  voting_consensus_flow.mmd
data/
  data_dictionary.csv
  enums.json
  seed_examples.json
prompts/
  implementation_agent_prompt.md
  code_review_prompt.md
  qa_agent_prompt.md
checklists/
  acceptance_checklist.md
  production_checklist.md
  privacy_review_checklist.md
templates/
  claustre_guide.md
  proposal_template.md
  problem_report_template.md
source/
  mandat-docent-prompt-v2.md
```

## Resultat esperat

La documentació defineix una aplicació Next.js + Neon/PostgreSQL + Drizzle + Auth.js amb Google OAuth, pensada com una “màquina de mandat” i no com un simple web de votacions. El nucli és un procés escalonat: problemes confirmats per centres, propostes vinculades a problemes, cost transparent, reptes estructurats, consolidació, vot pressupostari simbòlic, resultats agregats, representativitat pública i informe final negociable.
