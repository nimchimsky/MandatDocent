import Link from "next/link";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ProposalCard } from "@/components/domain-cards";
import { listProposals } from "@/lib/repositories/public-read";

export default async function MyProposalsPage() {
  const proposals = await listProposals();

  return (
    <AppShell>
      <PageHeader
        title="Les meves propostes"
        description="Espai de treball per convertir un problema vinculat en una demanda completa, costada i revisable."
        icon="proposals"
      />
      <Link
        href="/les-meves-propostes/nova"
        className="mb-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground no-underline"
      >
        Nova proposta
      </Link>
      <div className="grid gap-4 lg:grid-cols-2">
        {proposals.slice(0, 2).map((proposal) => (
          <ProposalCard key={proposal.id} proposal={proposal} />
        ))}
      </div>
    </AppShell>
  );
}
