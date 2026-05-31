import { AdminSection, AdminTable } from "@/components/admin-section";

export default function AdminChallengesPage() {
  return (
    <AdminSection
      title="Reptes"
      description="Moderacio basica de reptes tipificats amb motiu public i nota privada."
    >
      <AdminTable
        caption="Reptes"
        columns={["Tipus", "Estat", "Accio"]}
        rows={[
          ["cost_underestimated", "visible", "resposta pendent"],
          ["wrong_authority", "resolved", "autoritat corregida"],
          ["too_vague_to_negotiate", "visible", "demana concrecio"],
        ]}
      />
    </AdminSection>
  );
}
