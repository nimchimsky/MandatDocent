import { notFound } from "next/navigation";
import { AdminSection } from "@/components/admin-section";
import { CostRealismCard, ReadinessPanel } from "@/components/domain-cards";
import { getProposal } from "@/lib/repositories/public-read";

export default async function AdminProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proposal = await getProposal(id);

  if (!proposal) notFound();

  return (
    <AdminSection
      title={proposal.title}
      description="Revisio admin de proposta, versions, costos i elegibilitat."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <ReadinessPanel proposal={proposal} />
        <CostRealismCard proposal={proposal} />
      </div>
    </AdminSection>
  );
}
