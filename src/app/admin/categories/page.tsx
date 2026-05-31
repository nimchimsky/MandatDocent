import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminCategoriesPage() {
  return (
    <AdminSection
      title="Categories"
      description="Taxonomia publica per filtrar problemes i propostes."
    >
      <AdminTable
        caption="Categories"
        columns={["Categoria", "Activa"]}
        rows={[
          ["Burocracia, gestio i temps docent", "si"],
          ["Inclusio, NESE i atencio a la diversitat", "si"],
          ["Confort climatic i condicions ambientals", "si"],
        ]}
      />
    </AdminSection>
  );
}
