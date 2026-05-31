import Link from "next/link";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ProblemCard } from "@/components/domain-cards";
import { listProblems } from "@/lib/repositories/public-read";

export default async function ProblemsPage() {
  const problems = await listProblems();

  return (
    <AppShell>
      <PageHeader
        title="Problemes"
        description="Aquesta llista ordena problemes per centres diferents que els confirmen. No es una enquesta d'opinio: es un mapa de prevalenca."
        icon="problems"
      />
      <Link
        href="/problemes/nou"
        className="mb-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground no-underline"
      >
        Nou problema
      </Link>
      <div className="mb-5 flex flex-wrap gap-2 text-sm">
        {["categoria", "etapa", "territori", "evidencia", "sense proposta"].map(
          (filter) => (
            <button
              key={filter}
              className="rounded-md border border-border bg-surface px-3 py-2"
            >
              {filter}
            </button>
          ),
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {problems.map((problem) => (
          <ProblemCard key={problem.id} problem={problem} />
        ))}
      </div>
    </AppShell>
  );
}
