import { AdminSection, AdminTable } from "@/components/admin-section";
import { listCentres } from "@/lib/repositories/public-read";

export default async function AdminCentresPage() {
  const centres = await listCentres();

  return (
    <AdminSection
      title="Centres"
      description="Fixture local i import real fan upsert per source_id i conserven historial d'importacio."
    >
      <AdminTable
        caption="Centres importats"
        columns={["Centre", "Municipi", "Comarca", "Servei", "Titularitat"]}
        rows={centres.map((centre) => [
          centre.name,
          centre.municipality,
          centre.comarca,
          centre.service,
          centre.ownership,
        ])}
      />
    </AdminSection>
  );
}
