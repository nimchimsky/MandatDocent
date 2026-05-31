import Link from "next/link";
import { AppShell, PageHeader, PhaseBanner, StatGrid } from "@/components/app-shell";
import { ProposalCard } from "@/components/domain-cards";
import { getHomeReadModel } from "@/lib/repositories/public-read";

export default async function Home() {
  const { activeCycle, problems, proposals, representativity } =
    await getHomeReadModel();

  return (
    <AppShell>
      <PageHeader
        title="Convertim problemes compartits en demandes negociables"
        description="Mandat Docent no es un web de votacions generic: primer confirma prevalenca de problemes, despres disciplina propostes, estima costos i publica un mandat agregat sense dades personals."
        icon="proposals"
      />
      <PhaseBanner
        phase={activeCycle.phase}
        decisionWindow={activeCycle.decisionWindow}
      />
      <section className="mt-8">
        <StatGrid
          stats={[
            { label: "participants", value: String(representativity.participants) },
            {
              label: "centres representats",
              value: String(representativity.representedCentres),
              note: `${representativity.scopedCentres} centres dins l'abast`,
            },
            { label: "problemes actius", value: String(problems.length) },
            {
              label: "propostes finalistes",
              value: String(
                proposals.filter(
                  (proposal) =>
                    proposal.readiness.ballotEligibilityStatus === "eligible",
                ).length,
              ),
            },
          ]}
        />
      </section>
      <section className="mt-10 grid gap-5 lg:grid-cols-3">
        <div className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">1. Problemes</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            La prevalenca es compta per centres diferents, no per soroll o
            popularitat.
          </p>
        </div>
        <div className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">2. Propostes</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Cada demanda inclou versio completa, minim viable, autoritat i cost.
          </p>
        </div>
        <div className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">3. Mandat</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            El resultat separa intensitat, reach, consens i representativitat.
          </p>
        </div>
      </section>
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">Propostes preparades</h2>
          <Link href="/propostes" className="text-sm font-semibold text-primary">
            veure totes
          </Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {proposals.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
