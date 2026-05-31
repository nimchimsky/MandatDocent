# 05 — Rols, permisos i identitat

## Principi d’identitat

La legitimitat de Mandat Docent depèn de garantir que cada participant és realment un professional educatiu i que cada persona participa una sola vegada per ronda.

L’MVP utilitza Google OAuth amb dominis permesos:

- `xtec.cat`
- `educacio.gencat.cat`
- `gencat.cat`

`xtec.cat` és el domini primari esperat.

## Onboarding

Després del primer login correcte, si l’usuari no té perfil complet, se’l redirigeix a `/perfil`.

Camps obligatoris:

- perfil professional;
- centre principal;
- acceptació d’avís de privacitat;
- confirmació de no introduir dades personals d’alumnes o famílies en textos oberts.

El centre es tria per typeahead sobre centres importats. No és text lliure.

## Perfils professionals

Enum recomanat:

```ts
type ProfessionalProfile =
  | "primary_teacher"
  | "secondary_teacher"
  | "fp_teacher"
  | "special_regime_teacher"
  | "adult_education_teacher"
  | "orientation_professional"
  | "social_educator"
  | "tis"
  | "tei"
  | "vetllador"
  | "support_staff"
  | "administration_services"
  | "other_education_staff";
```

UI en català:

- docent primària
- docent secundària
- docent FP
- docent ensenyaments de règim especial
- docent adults
- professional d’orientació
- educador/a social
- TIS
- TEI
- vetllador/a
- PAE / personal de suport
- personal d’administració i serveis
- altre personal educatiu

## Rols de sistema

### Participant

Pot:

- veure pàgines públiques;
- editar perfil propi;
- crear problemes;
- confirmar problemes;
- crear esborranys de proposta;
- editar propostes pròpies abans de revisió/fusió;
- crear reptes estructurats;
- respondre reptes a propostes pròpies;
- votar durant la fase de votació;
- veure el seu ballot abans d’enviar.

No pot:

- veure noms d’altres participants;
- veure vots individuals;
- gestionar elegibilitat;
- modificar fases.

### Synthesiser

Participant amb permís addicional per àmbit territorial.

Pot:

- proposar fusions;
- proposar versions consolidades;
- afegir justificació pública de síntesi.

No pot:

- aprovar fusions;
- eliminar propostes;
- canviar vots;
- marcar elegibilitat final.

### Admin

Pot:

- gestionar fases;
- revisar propostes;
- marcar elegibilitat;
- aprovar fusions;
- moderar reptes i comentaris;
- gestionar supòsits de cost;
- importar centres;
- mantenir seguiment institucional;
- generar informe final;
- veure dades agregades d’admin.

Ha de deixar log en:

- canvi de fase;
- aprovació/rebuig d’elegibilitat;
- fusió;
- moderació;
- canvi de supòsit de cost;
- override de suggeriment del sistema;
- canvi de configuració metodològica.

### Superadmin

Pot:

- gestionar admins;
- gestionar configuració global;
- executar scripts de seed/import;
- veure diagnòstics tècnics;
- modificar scope del procés;
- definir envelope pressupostari;
- definir garant metodològic.

## Model de permisos

Totes les accions s’han de validar server-side.

Exemple conceptual:

```ts
canCreateProblem(user, phase)
canConfirmProblem(user, problem, phase)
canEditProposal(user, proposal, phase)
canSubmitChallenge(user, proposal, phase)
canVote(user, votingRound, phase)
canManageEligibility(user)
canApproveMerge(user)
canChangePhase(user)
```

## Domini permès

Flux:

1. Auth.js rep perfil Google.
2. Es normalitza email a minúscules.
3. Es comprova domini contra `ALLOWED_EMAIL_DOMAINS`.
4. Si no és permès, es rebutja login amb missatge català clar.
5. Si és permès, es crea o actualitza usuari.
6. Es bootstrapen rols si l’email és a `ADMIN_EMAILS` o `SUPERADMIN_EMAILS`.

Missatge recomanat:

> Aquest espai està restringit a comptes educatius autoritzats. Si treballes en educació pública i creus que el teu compte hauria d’entrar, contacta amb l’organització del procés.

## Canvis de perfil o centre

L’usuari pot canviar centre o perfil, però:

- es registra a `user_profile_history`;
- els vots ja emesos conserven l’estrat snapshot de la ronda;
- els nous càlculs poden utilitzar perfil actual només fins abans de votar.

Recomanació per vots:

- guardar a `votes` el snapshot de `centre_id`, `professional_profile`, `service_id`, `comarca_id`, `stage_group` en el moment d’enviar el vot.

Això evita que canvis posteriors alterin resultats històrics.

## Privacitat de rols

- Els rols d’admin/superadmin no cal mostrar-los públicament.
- Els sintetitzadors poden mostrar-se com a “equip de síntesi territorial” sense nom personal.
- Propostes i reptes no mostren autoria pública.
