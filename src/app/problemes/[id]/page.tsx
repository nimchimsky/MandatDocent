import { notFound } from "next/navigation";
import { AppShell, PageHeader, StatGrid } from "@/components/app-shell";
import { EvidenceBadge, ProposalCard } from "@/components/domain-cards";
import { getProblem, listProposals } from "@/lib/repositories/public-read";

export default async function ProblemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const problem = await getProblem(id);

  if (!problem) notFound();

  const proposals = await listProposals();
  const linkedProposals = proposals.filter((proposal) =>
    proposal.linkedProblemIds.includes(problem.id),
  );

  return (
    <AppShell>
      <PageHeader
        title={problem.title}
        description={problem.description}
        icon="problems"
      />
      <div className="mb-6">
        <EvidenceBadge level={problem.evidenceLevel} />
      </div>
      <StatGrid
        stats={[
          { label: "centres", value: String(problem.centres) },
          { label: "comarques", value: String(problem.comarques) },
          { label: "serveis", value: String(problem.services) },
          { label: "perfils", value: String(problem.profiles) },
        ]}
      />
      <section className="mt-8 rounded-md border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Privacitat</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          No incloguis noms d&apos;alumnes, families ni dades mediques o
          identificables. Explica la situacio de manera general i professional.
        </p>
      </section>
      <section className="mt-8">
        <h2 className="mb-4 text-2xl font-semibold">Propostes vinculades</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {linkedProposals.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
