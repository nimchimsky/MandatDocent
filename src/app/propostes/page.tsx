import { AppShell, PageHeader } from "@/components/app-shell";
import { ProposalCard } from "@/components/domain-cards";
import { listProposals } from "@/lib/repositories/public-read";

export default async function ProposalsPage() {
  const proposals = await listProposals();

  return (
    <AppShell>
      <PageHeader
        title="Propostes"
        description="Les propostes han d'estar vinculades a problemes prevalents i han d'explicar demanda completa, minim viable, autoritat competent, cost i riscos."
        icon="proposals"
      />
      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        {["categoria", "cost", "autoritat", "elegibilitat", "consens"].map(
          (filter) => (
            <button
              key={filter}
              className="rounded-md border border-border bg-surface px-3 py-2"
            >
              {filter}
            </button>
          ),
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {proposals.map((proposal) => (
          <ProposalCard key={proposal.id} proposal={proposal} />
        ))}
      </div>
    </AppShell>
  );
}
