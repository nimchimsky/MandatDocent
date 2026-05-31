import { AppShell, PageHeader, StatGrid } from "@/components/app-shell";
import { formatPercent } from "@/lib/labels";
import { getRepresentativityReadModel } from "@/lib/repositories/public-read";

export default async function RepresentativityPage() {
  const representativity = await getRepresentativityReadModel();

  return (
    <AppShell>
      <PageHeader
        title="Representativitat"
        description="Aquest proces nomes pot afirmar amb forca allo que la participacio permet defensar. Per aixo mostrem tambe on som febles."
        icon="results"
      />
      <StatGrid
        stats={[
          { label: "participants", value: String(representativity.participants) },
          {
            label: "centres representats",
            value: String(representativity.representedCentres),
          },
          {
            label: "cobertura de centres",
            value: formatPercent(
              representativity.representedCentres / representativity.scopedCentres,
            ),
          },
          { label: "centres dins abast", value: String(representativity.scopedCentres) },
        ]}
      />
      <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <div className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">Distribucio territorial</h2>
          <div className="mt-4 space-y-3">
            {representativity.services.map((service) => (
              <div key={service.label}>
                <div className="flex justify-between gap-3 text-sm">
                  <span>{service.label}</span>
                  <span>{service.participants} participants</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{
                      width: `${(service.participants / representativity.participants) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">On som febles</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {representativity.weakSpots.map((spot) => (
              <li key={spot}>{spot}</li>
            ))}
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
