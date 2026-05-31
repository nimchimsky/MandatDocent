import { AdminSection, AdminTable } from "@/components/admin-section";
import { EvidenceVerificationForm } from "@/components/admin-forms";
import { evidenceLabels } from "@/lib/labels";
import { listProblems } from "@/lib/repositories/public-read";

export default async function AdminProblemsPage() {
  const problems = await listProblems();

  return (
    <AdminSection
      title="Problemes"
      description="Verificacio documental L5 conserva el nivell distributiu L1-L4."
    >
      <div className="mb-6">
        <EvidenceVerificationForm problems={problems} />
      </div>
      <AdminTable
        caption="Problemes"
        columns={["Problema", "Centres", "Evidencia", "Estat"]}
        rows={problems.map((problem) => [
          problem.title,
          String(problem.centres),
          problem.evidenceLevel ? evidenceLabels[problem.evidenceLevel] : "sense evidencia",
          "active",
        ])}
      />
    </AdminSection>
  );
}
