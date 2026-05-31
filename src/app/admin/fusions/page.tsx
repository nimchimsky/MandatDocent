import { AdminSection, AdminTable } from "@/components/admin-section";
import { MergeAdminForms } from "@/components/admin-forms";
import { listProposals } from "@/lib/repositories/public-read";

export default async function AdminMergesPage() {
  const proposals = await listProposals();

  return (
    <AdminSection
      title="Fusions"
      description="Synthesiser proposa fusions i admin aprova amb justificacio publica."
    >
      <div className="mb-6">
        <MergeAdminForms proposals={proposals} />
      </div>
      <AdminTable
        caption="Fusions"
        columns={["Font", "Desti", "Estat"]}
        rows={[["Proposta similar A", "Proposta finalista B", "proposed"]]}
      />
    </AdminSection>
  );
}
