import { AdminSection, AdminTable } from "@/components/admin-section";
import { CostAssumptionForm } from "@/components/admin-forms";

export default function AdminCostsPage() {
  return (
    <AdminSection
      title="Costos i suposits"
      description="Els suposits tenen versions. Les versions bloquejades no se sobreescriuen."
    >
      <div className="mb-6">
        <CostAssumptionForm />
      </div>
      <AdminTable
        caption="Suposits de cost"
        columns={["Clau", "Valor", "Locked"]}
        rows={[
          ["teacher_fte_gross_annual", "55000 EUR", "si"],
          ["support_professional_fte_gross_annual", "42000 EUR", "si"],
          ["training_hour", "45 EUR", "si"],
        ]}
      />
    </AdminSection>
  );
}
