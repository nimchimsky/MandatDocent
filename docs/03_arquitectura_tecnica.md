# 03 — Arquitectura tècnica

## Resum d’arquitectura

Mandat Docent s’implementa com una aplicació **Next.js App Router** desplegada a **Vercel**, amb base de dades **PostgreSQL a Neon**, ORM **Drizzle**, autenticació amb **Auth.js / NextAuth** i Google OAuth, validació amb **Zod** i UI amb **Tailwind CSS** i components accessibles.

L’arquitectura segueix quatre capes:

1. **Capa pública**
   - pàgines de consulta: inici, problemes, propostes, resultats, metodologia, representativitat, seguiment, kit de claustre i informe final;
   - no mostra dades personals;
   - renderització preferentment server-side.

2. **Capa participant**
   - perfil professional;
   - centre;
   - creació de problemes;
   - confirmació de problemes;
   - propostes pròpies;
   - reptes estructurats;
   - vot pressupostari.

3. **Capa admin**
   - gestió de fases;
   - importació de centres;
   - revisió d’elegibilitat;
   - fusió de propostes;
   - supòsits de cost;
   - rols;
   - informe final;
   - seguiment institucional;
   - logs d’auditoria.

4. **Capa domini**
   - funcions pures de cost;
   - funcions pures de consens;
   - funcions pures d’evidència;
   - validacions Zod compartides;
   - permisos i polítiques d’accés;
   - consultes Drizzle.

## Decisions clau

### Server Actions com a via principal d’escriptura

Per l’MVP es recomana usar **Server Actions** per:

- crear problemes;
- confirmar problemes;
- crear/editar propostes;
- votar;
- respondre reptes;
- accions admin.

Motiu: redueixen boilerplate respecte API REST, mantenen lògica prop de les pàgines i encaixen bé amb Next.js App Router.

Les API routes es reserven per:

- auth;
- importacions o endpoints tècnics;
- webhooks futurs;
- descàrrega d’exports si s’afegeixen.

### Drizzle sobre Prisma

Drizzle és adequat perquè:

- és lleuger;
- genera SQL explícit;
- funciona bé amb Neon serverless;
- facilita mantenir control sobre constraints, índexs i triggers.

### Càlculs de consens transparents

Els algoritmes han de poder explicar-se amb SQL i pseudocodi simple. No s’ha d’introduir cap model opac.

### Sense background workers

Totes les operacions han de ser síncrones o administratives:

- import de centres executat per script;
- recalculs petits en accions admin;
- informe generat com a pàgina HTML;
- res de cues, cron jobs ni workers en v1.

## Estructura recomanada

```text
/app
  /(public)
    page.tsx
    problemes/page.tsx
    propostes/page.tsx
    resultats/page.tsx
    representativitat/page.tsx
    metodologia/page.tsx
    seguiment/page.tsx
    kit-claustre/page.tsx
    informe/page.tsx
  /(dashboard)
    perfil/page.tsx
    les-meves-propostes/page.tsx
    vot/page.tsx
  /admin
    page.tsx
    fases/page.tsx
    centres/page.tsx
    propostes/page.tsx
    fusions/page.tsx
    costos/page.tsx
    usuaris/page.tsx
    informe/page.tsx
    seguiment/page.tsx
  /api/auth/[...nextauth]/route.ts
/components
  /ui
  /forms
  /problems
  /proposals
  /voting
  /challenges
  /results
  /admin
  /report
/lib
  /auth
  /db
  /validation
  /costing
  /consensus
  /evidence
  /imports
  /permissions
  /settings
  /similarity
/db
  /schema
  /migrations
  /seed
/scripts
  import-centres.ts
  seed.ts
/tests
  /unit
  /integration
```

## Flux general de dades

1. Usuari entra amb Google OAuth.
2. Auth valida domini permès.
3. Si no té perfil, el redirigeix a onboarding.
4. L’usuari tria centre importat i perfil professional.
5. El centre determina comarca i servei territorial.
6. L’usuari crea o confirma problemes.
7. Les propostes s’enllacen a problemes.
8. Readiness i prevalença determinen elegibilitat.
9. Els vots generen mètriques agregades.
10. L’informe final consulta aquestes mètriques i les presenta sense dades personals.

## Components de domini

### `/lib/evidence`

Responsable de:

- comptar centres diferents;
- comptar comarques;
- comptar serveis territorials;
- comptar perfils professionals;
- determinar L1–L5;
- aplicar verificació manual de documentació per L5.

### `/lib/consensus`

Responsable de:

- intensitat;
- reach;
- agreement per dimensió;
- tier de consens;
- nivell de mandat.

### `/lib/costing`

Responsable de:

- models de cost;
- validació de paràmetres;
- càlculs de cost anual, inicial i recurrent;
- comparació amb envelope;
- opportunity-cost display.

### `/lib/permissions`

Responsable de:

- participant/admin/superadmin/synthesiser;
- accés per fase;
- accions autoritzades;
- checks d’abast territorial.

## Rendiment

MVP:

- consultes amb índexs clars;
- paginació en llistats;
- càlculs agregats en SQL;
- revalidació de pàgines públiques quan canvia la fase o hi ha nous resultats.

Futur:

- materialized views;
- taules cache d’agregats;
- job programat per recalculs.

## Seguretat arquitectònica

- Secrets només a variables d’entorn.
- Validació Zod a entrada.
- Validació DB amb constraints.
- Server-side authorization a cada acció.
- Logs d’auditoria per accions privilegiades.
- No exposar identificadors interns si no cal.
- Cap dada personal en informe o pàgines públiques.
