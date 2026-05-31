import { AdminSection, AdminTable } from "@/components/admin-section";
import { eligibilityLabels } from "@/lib/labels";
import { listProposals } from "@/lib/repositories/public-read";

export default async function AdminProposalsPage() {
  const proposals = await listProposals();

  return (
    <AdminSection
      title="Propostes"
      description="Revisio d'elegibilitat, autoritat competent, readiness i estat de ballot."
    >
      <AdminTable
        caption="Propostes"
        columns={["Proposta", "Readiness", "Elegibilitat", "Autoritat"]}
        rows={proposals.map((proposal) => [
          proposal.title,
          proposal.readiness.readinessStatus,
          eligibilityLabels[proposal.readiness.ballotEligibilityStatus],
          proposal.competentAuthority,
        ])}
      />
    </AdminSection>
  );
}
