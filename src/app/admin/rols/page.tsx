import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminRolesPage() {
  return (
    <AdminSection
      title="Rols"
      description="Rols participant, synthesiser, admin i superadmin amb abast global, servei o comarca."
    >
      <AdminTable
        caption="Rols"
        columns={["Rol", "Abast", "Usuari"]}
        rows={[
          ["admin", "global", "seed-admin"],
          ["synthesiser", "servei", "seed-synthesiser"],
        ]}
      />
    </AdminSection>
  );
}
