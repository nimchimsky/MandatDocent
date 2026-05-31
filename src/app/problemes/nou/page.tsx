import { AppShell, PageHeader } from "@/components/app-shell";
import { ProblemForm } from "@/components/problem-form";

export default function NewProblemPage() {
  return (
    <AppShell>
      <PageHeader
        title="Nou problema"
        description="Crear o confirmar un problema ha de ser facil, pero no incloguis dades personals identificables. La prevalenca es recalcula per centres diferents."
        icon="problems"
      />
      <ProblemForm />
    </AppShell>
  );
}
