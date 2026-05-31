import { AppShell, PageHeader } from "@/components/app-shell";
import { formatCurrency, formatPercent, mandateLabels } from "@/lib/labels";
import {
  getRepresentativityReadModel,
  listProposals,
} from "@/lib/repositories/public-read";

export default async function ReportPage() {
  const [proposals, representativity] = await Promise.all([
    listProposals(),
    getRepresentativityReadModel(),
  ]);

  return (
    <AppShell>
      <PageHeader
        title="Informe final"
        description="Informe HTML imprimible sense dades personals, pensat per convertir el resultat en blocs de negociacio."
        icon="report"
      />
      <article className="space-y-6">
        <section className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-xl font-semibold">Legitimitat i febleses</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Hi participen {representativity.participants} persones de{" "}
            {representativity.representedCentres} centres, amb cobertura del{" "}
            {formatPercent(
              representativity.representedCentres / representativity.scopedCentres,
            )}{" "}
            dels centres dins l&apos;abast.
          </p>
        </section>
        <section className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-xl font-semibold">Paquet costed</h2>
          <div className="mt-4 grid gap-3">
            {proposals.map((proposal) => (
              <div key={proposal.id} className="rounded-md bg-muted p-4">
                <h3 className="font-semibold">{proposal.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {mandateLabels[proposal.result.mandateStrength]} ·{" "}
                  {formatCurrency(proposal.cost.estimatedFirstYearCostEur)}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-xl font-semibold">Disclaimer</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Aquest suport es fort dins l&apos;abast del proces. El cost es estimat i
            la representativitat limita la força de qualsevol afirmacio publica.
          </p>
        </section>
      </article>
    </AppShell>
  );
}
