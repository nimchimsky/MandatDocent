import { AppShell, PageHeader } from "@/components/app-shell";
import {
  consensusLabels,
  formatCurrency,
  formatPercent,
  mandateLabels,
} from "@/lib/labels";
import { listProposals } from "@/lib/repositories/public-read";

export default async function ResultsPage() {
  const proposals = await listProposals();
  const ranked = [...proposals].sort(
    (a, b) => b.result.totalPoints - a.result.totalPoints,
  );

  return (
    <AppShell>
      <PageHeader
        title="Resultats agregats"
        description="Els resultats mostren nomes agregats: punts, reach, consens, cost, punts per euro i vista centre-normalitzada. No es publiquen noms ni correus."
        icon="results"
      />
      <div className="overflow-x-auto rounded-md border border-border bg-surface">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <caption className="sr-only">Ranking agregat de propostes</caption>
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3">Proposta</th>
              <th className="p-3">Punts</th>
              <th className="p-3">Reach</th>
              <th className="p-3">Consens</th>
              <th className="p-3">Mandat</th>
              <th className="p-3">Cost primer any</th>
              <th className="p-3">Punts/euro</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((proposal) => (
              <tr key={proposal.id} className="border-t border-border">
                <td className="p-3 font-medium">{proposal.title}</td>
                <td className="p-3">{proposal.result.totalPoints}</td>
                <td className="p-3">{formatPercent(proposal.result.reach)}</td>
                <td className="p-3">
                  {consensusLabels[proposal.result.consensusTier]}
                </td>
                <td className="p-3">
                  {mandateLabels[proposal.result.mandateStrength]}
                </td>
                <td className="p-3">
                  {formatCurrency(proposal.cost.estimatedFirstYearCostEur)}
                </td>
                <td className="p-3">
                  {proposal.result.pointsPerEuro
                    ? proposal.result.pointsPerEuro.toFixed(5)
                    : "cost zero/regulatori"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-6 rounded-md border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Vista centre-normalitzada</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Aquesta vista es alternativa i serveix per detectar si centres molt
          grans dominen el resultat. El recompte canonic continua sent el total
          de punts agregats.
        </p>
      </section>
    </AppShell>
  );
}
