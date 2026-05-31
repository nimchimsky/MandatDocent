# Checklist de producció

## Configuració

- [ ] `DATABASE_URL` producció.
- [ ] `NEXTAUTH_SECRET` fort.
- [ ] `NEXTAUTH_URL` correcte.
- [ ] Google OAuth callback producció.
- [ ] `ALLOWED_EMAIL_DOMAINS` revisat.
- [ ] `SUPERADMIN_EMAILS` revisat.
- [ ] `ADMIN_EMAILS` revisat.

## Procés

- [ ] Scope definit.
- [ ] Decision window definida.
- [ ] Envelope definit.
- [ ] Meaning de l’envelope escrit.
- [ ] Garant metodològic definit o explícitament buit.
- [ ] Methodology version bloquejada abans de vot.
- [ ] Categories seedades.
- [ ] Supòsits de cost seedats.
- [ ] Centres importats.

## Seguretat

- [ ] No secrets al repo.
- [ ] Admin routes protegides.
- [ ] Server actions amb permisos.
- [ ] Validació Zod.
- [ ] Constraints de vot.
- [ ] Trigger de vot submitted exactament 100 punts.
- [ ] Rate limit bàsic.
- [ ] Logs d’auditoria.

## Privacitat

- [ ] Pàgines públiques sense emails.
- [ ] Informe sense dades personals.
- [ ] Supressió de cel·les petites configurada.
- [ ] Textos amb avisos de no incloure dades sensibles.
- [ ] Moderació activa.
- [ ] Política de privacitat publicada.

## Qualitat

- [ ] Tests unitaris passen.
- [ ] Tests integració passen.
- [ ] Build Vercel passa.
- [ ] Lighthouse/accessibilitat revisat.
- [ ] Mobile revisat.
- [ ] Print CSS informe revisat.
- [ ] Kit claustre imprimible.

## Operació

- [ ] Equip admin format.
- [ ] Pla de suport incidències.
- [ ] Pla de comunicació.
- [ ] Pla d’outreach a territoris febles.
- [ ] Procediment de rollback.
