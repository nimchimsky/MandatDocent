# 18 — Desplegament: Neon, Vercel i Google OAuth

## Prerequisits

- compte GitHub;
- compte Vercel;
- projecte Neon;
- credencials Google OAuth;
- Node i gestor de paquets;
- repositori amb el codi.

## Configuració local

```bash
git clone <repo>
cd mandat-docent
pnpm install
cp .env.example .env.local
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## Neon

Passos:

1. Crear projecte Neon.
2. Copiar connection string.
3. Afegir a `.env.local`:
   ```env
   DATABASE_URL=...
   ```
4. Executar migracions.
5. Executar seed.
6. Verificar connexió amb health check.

## Google OAuth

Passos generals:

1. Crear projecte a Google Cloud.
2. Configurar OAuth consent screen.
3. Crear OAuth Client ID web.
4. Afegir Authorized redirect URI:
   - local: `http://localhost:3000/api/auth/callback/google`
   - producció: `https://<domini>/api/auth/callback/google`
5. Copiar:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
6. Afegir dominis permesos a `ALLOWED_EMAIL_DOMAINS`.

## NextAuth

Variables:

```env
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
```

En producció:

```env
NEXTAUTH_URL=https://<domini>
```

## Vercel

Passos:

1. Importar repo GitHub.
2. Configurar framework Next.js.
3. Afegir variables d’entorn.
4. Deploy.
5. Executar migracions des d’entorn local apuntant a DB producció o amb script controlat.
6. Crear superadmin via env i seed.
7. Verificar OAuth callback.
8. Verificar pàgines públiques.

## Variables d’entorn de producció

Obligatòries:

- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `ALLOWED_EMAIL_DOMAINS`
- `SUPERADMIN_EMAILS`

Recomanades abans d’obrir procés:

- `PROCESS_SCOPE_LABEL`
- `DECISION_WINDOW_DATE`
- `DECISION_WINDOW_LABEL`
- `METHODOLOGY_GUARANTOR_NAME`
- `BUDGET_ENVELOPE_EUR`
- `BUDGET_ENVELOPE_MEANING`

## Migracions

Comandes recomanades:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:studio
```

No modificar manualment la DB de producció excepte emergència.

## Seed admin

El seed ha de:

- llegir `SUPERADMIN_EMAILS`;
- crear usuaris si no existeixen;
- assignar rol superadmin;
- llegir `ADMIN_EMAILS`;
- assignar rol admin;
- crear categories;
- crear supòsits de cost inicials;
- crear cicle actiu si no existeix;
- crear fases tancades.

## Checklist abans d’obrir a participants

- OAuth funciona.
- Només entren dominis permesos.
- Centres importats.
- Scope configurat.
- Methodology publicada.
- Cost assumptions revisats.
- Envelope definit.
- Kit de claustre visible.
- Privacitat revisada.
- Admins configurats.
- Pàgina representativitat funciona.
- Logs d’auditoria actius.

## Rollback

En cas d’error greu:

1. Tancar fase.
2. Activar missatge de manteniment si cal.
3. Revisar logs.
4. Fer rollback de deploy a Vercel.
5. No tocar resultats sense log i justificació.
6. Comunicar incidència si afecta vot o dades.
