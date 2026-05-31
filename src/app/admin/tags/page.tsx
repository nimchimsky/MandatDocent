import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminTagsPage() {
  return (
    <AdminSection
      title="Tags"
      description="Etiquetes operatives per revisar llistats sense alterar la taxonomia publica."
    >
      <AdminTable
        caption="Tags"
        columns={["Tag", "Us"]}
        rows={[
          ["cost-zero", "via regulatoria"],
          ["pilotable", "pot provar-se territorialment"],
          ["risc-legal", "requereix revisio"],
        ]}
      />
    </AdminSection>
  );
}
