import { AppShell, PageHeader } from "@/components/app-shell";
import { getActiveCycleReadModel } from "@/lib/repositories/public-read";

const sections = [
  [
    "Problemes i evidencia",
    "L1 reportat, L2 confirmat al centre, L3 patro territorial, L4 sistemic i L5 documentat. L5 no esborra el nivell distributiu.",
  ],
  [
    "Vot pressupostari",
    "Cada participant te 100 punts, maxim 40 per proposta, i l'enviament final ha de sumar exactament 100.",
  ],
  [
    "Consens",
    "El consens separa intensitat, reach i agreement per etapa, territori i perfil professional.",
  ],
  [
    "Privacitat",
    "Les pagines publiques i l'informe final no mostren autoria, correus ni dades personals.",
  ],
  [
    "Cost",
    "Els costos son estimacions transparents amb suposits versionats, no certificacions pressupostaries oficials.",
  ],
];

export default async function MethodologyPage() {
  const activeCycle = await getActiveCycleReadModel();

  return (
    <AppShell>
      <PageHeader
        title="Metodologia"
        description={`Versio bloquejada el ${activeCycle.methodologyLockedAt}. Les regles no canvien durant una votacio oberta.`}
        icon="report"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(([title, body]) => (
          <section
            key={title}
            className="rounded-md border border-border bg-surface p-5"
          >
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {body}
            </p>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
