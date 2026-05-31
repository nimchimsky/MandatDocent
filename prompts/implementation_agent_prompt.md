# Prompt d’implementació per a agent de codi

Implementa l’MVP complet de **Mandat Docent** a partir d’aquesta documentació. No improvisis una app de votacions genèrica: el producte és una màquina de mandat bottom-up per convertir problemes reals del sistema educatiu en demandes costades, comparables, prioritzades i negociables.

## Objectiu

Construir una aplicació web production-oriented amb:

- Next.js App Router;
- TypeScript strict;
- Tailwind CSS;
- components accessibles;
- PostgreSQL a Neon;
- Drizzle ORM;
- Auth.js / NextAuth amb Google OAuth;
- Zod per validació;
- deploy a Vercel;
- sense serveis de pagament ni dependències innecessàries.

## Abans de programar

1. Llegeix tota la documentació del paquet.
2. Escriu al README una secció “Architecture summary” de 400–600 paraules.
3. Documenta decisions i assumpcions.
4. Fixa versions reals al `package.json`; no deixis “latest” sense bloquejar.
5. Implementa primer un vertical slice complet.

## Principis no negociables

- UI en català.
- Cap marca sindical o de partit.
- Problemes abans que propostes.
- Prevalença per centres diferents.
- Propostes vinculades a problemes.
- Costos transparents amb supòsits versionats.
- Demanda completa i demanda mínima viable.
- Autoritat competent obligatòria.
- Reptes estructurats.
- Vot pressupostari de 100 punts.
- Cap proposta >40 punts per votant.
- Resultats només agregats.
- Supressió de cel·les petites en resultats públics.
- Consens separat en intensitat, reach i agreement.
- Representativitat pública.
- Informe final HTML imprimible.
- Seguiment institucional.
- Cap dada personal pública.

## Entrega esperada

Inclou:

- codi complet;
- schema Drizzle;
- migracions;
- triggers SQL necessaris;
- seed;
- fixture de centres;
- importador de centres;
- tests de costing, evidence i consensus;
- README complet;
- `.env.example`;
- instruccions Neon/Vercel/OAuth;
- checklist de producció.

## Ordre d’implementació recomanat

1. Bootstrap Next.js.
2. DB + Drizzle + schema base.
3. Auth i onboarding.
4. Centres i import.
5. Problemes i confirmacions.
6. Propostes i readiness.
7. Costos.
8. Reptes.
9. Consolidació.
10. Vot.
11. Resultats i consens.
12. Representativitat.
13. Informe.
14. Seguiment.
15. Tests i hardening.

## Qualitat

No deixis dades falses com a resultats reals. Qualsevol seed d’exemple ha d’estar marcat com a exemple.

No generis PDF. L’informe i el kit de claustre són HTML amb print CSS.

No afegeixis IA, file uploads, email notifications ni analytics externs.
