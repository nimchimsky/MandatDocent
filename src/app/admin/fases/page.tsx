import { AdminSection, AdminTable } from "@/components/admin-section";
import { PhaseAdminForms } from "@/components/admin-forms";

export default function AdminPhasesPage() {
  return (
    <AdminSection
      title="Fases"
      description="Obrir vot exigeix metodologia bloquejada i registra phase_events."
    >
      <div className="mb-6">
        <PhaseAdminForms />
      </div>
      <AdminTable
        caption="Fases del cicle"
        columns={["Fase", "Estat", "Guard"]}
        rows={[
          ["problemes", "completed", "no permet noves confirmacions"],
          ["propostes", "open", "requereix perfil complet"],
          ["deliberacio", "open", "reptes tipificats"],
          ["vot", "closed", "metodologia locked"],
        ]}
      />
    </AdminSection>
  );
}
