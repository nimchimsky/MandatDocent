import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminDiagnosticsPage() {
  return (
    <AdminSection
      title="Diagnostics"
      description="Comprovacions basiques de runtime, base de dades i configuracio."
    >
      <AdminTable
        caption="Diagnostics"
        columns={["Servei", "Estat", "Nota"]}
        rows={[
          ["Next.js", "ok", "App Router"],
          ["Database", "pendent", "configura DATABASE_URL"],
          ["Auth", "pendent", "configura Google OAuth"],
        ]}
      />
    </AdminSection>
  );
}
