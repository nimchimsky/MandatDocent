import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminUsersPage() {
  return (
    <AdminSection
      title="Usuaris"
      description="Vista minima per moderacio i suport. Cap dada personal surt a les pagines publiques."
    >
      <AdminTable
        caption="Usuaris"
        columns={["Domini", "Perfil", "Centre", "Onboarding"]}
        rows={[
          ["xtec.cat", "primary_teacher", "Escola El Sagrer", "completed"],
          ["xtec.cat", "secondary_teacher", "Institut Montilivi", "completed"],
        ]}
      />
    </AdminSection>
  );
}
