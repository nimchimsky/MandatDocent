import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminAuditPage() {
  return (
    <AdminSection
      title="Auditoria"
      description="Accions critiques: fases, verificacions, fusions, moderacio i seguiment."
    >
      <AdminTable
        caption="Logs d'auditoria"
        columns={["Accio", "Entitat", "Motiu public"]}
        rows={[
          ["open_phase", "proposals", "obertura del periode de propostes"],
          ["verify_evidence", "problem", "documentacio contrastada"],
          ["update_tracking", "mandate_demand_response", "resposta registrada"],
        ]}
      />
    </AdminSection>
  );
}
