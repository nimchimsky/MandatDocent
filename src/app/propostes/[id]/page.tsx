import { notFound } from "next/navigation";
import { AppShell, PageHeader } from "@/components/app-shell";
import {
  ChallengeSummary,
  ConsensusMetricsCard,
  CostRealismCard,
  ReadinessPanel,
} from "@/components/domain-cards";
import { getProposal } from "@/lib/repositories/public-read";

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proposal = await getProposal(id);

  if (!proposal) notFound();

  return (
    <AppShell>
      <PageHeader
        title={proposal.title}
        description={proposal.summary}
        icon="proposals"
      />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-md border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">Demanda completa</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {proposal.fullDemand}
          </p>
          <h2 className="mt-6 text-lg font-semibold">Minim viable</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {proposal.minimumViableDemand}
          </p>
          <h2 className="mt-6 text-lg font-semibold">Autoritat competent</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {proposal.competentAuthority}
          </p>
        </section>
        <ReadinessPanel proposal={proposal} />
        <CostRealismCard proposal={proposal} />
        <ConsensusMetricsCard proposal={proposal} />
        <ChallengeSummary />
      </div>
    </AppShell>
  );
}
