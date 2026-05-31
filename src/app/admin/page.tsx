import Link from "next/link";
import { AppShell, PageHeader, StatGrid } from "@/components/app-shell";
import { getAdminOverview } from "@/lib/repositories/public-read";

const adminLinks = [
  ["Fases", "/admin/fases"],
  ["Centres", "/admin/centres"],
  ["Propostes", "/admin/propostes"],
  ["Fusions", "/admin/fusions"],
  ["Costos", "/admin/costos"],
  ["Usuaris", "/admin/usuaris"],
  ["Informe", "/admin/informe"],
  ["Seguiment", "/admin/seguiment"],
  ["Auditoria", "/admin/auditoria"],
  ["Diagnostics", "/admin/diagnostics"],
];

export default async function AdminPage() {
  const { centres, problems, proposals, representativity } = await getAdminOverview();

  return (
    <AppShell>
      <PageHeader
        title="Panell admin"
        description="Gestio de fases, centres, elegibilitat, fusions, costos, seguiment i logs d'auditoria. Les accions critiques requereixen rol admin."
        icon="report"
      />
      <StatGrid
        stats={[
          { label: "centres fixture", value: String(centres.length) },
          { label: "participants", value: String(representativity.participants) },
          { label: "problemes", value: String(problems.length) },
          { label: "propostes", value: String(proposals.length) },
        ]}
      />
      <nav className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        {adminLinks.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="rounded-md border border-border bg-surface p-4 font-semibold no-underline hover:bg-muted"
          >
            {label}
          </Link>
        ))}
      </nav>
    </AppShell>
  );
}
