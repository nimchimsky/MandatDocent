import Link from "next/link";
import { BarChart3, ClipboardList, FileText, Landmark, Vote } from "lucide-react";

const publicLinks = [
  ["Problemes", "/problemes"],
  ["Propostes", "/propostes"],
  ["Resultats", "/resultats"],
  ["Representativitat", "/representativitat"],
  ["Metodologia", "/metodologia"],
  ["Seguiment", "/seguiment"],
];

const workLinks = [
  ["Perfil", "/perfil"],
  ["Propostes meves", "/les-meves-propostes"],
  ["Vot", "/vot"],
  ["Admin", "/admin"],
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface/95 no-print">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <Link href="/" className="flex items-center gap-3 no-underline">
              <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground">
                <Landmark size={21} aria-hidden />
              </span>
              <span>
                <span className="block text-lg font-semibold">Mandat Docent</span>
                <span className="block text-sm text-muted-foreground">
                  Problemes, demandes i mandat negociable
                </span>
              </span>
            </Link>
            <nav aria-label="Treball" className="flex flex-wrap gap-2">
              {workLinks.map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm font-medium no-underline hover:bg-muted"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <nav aria-label="Public" className="flex gap-2 overflow-x-auto pb-1">
            {publicLinks.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground no-underline hover:bg-muted hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}

export function PhaseBanner({
  phase,
  decisionWindow,
}: {
  phase: string;
  decisionWindow: string;
}) {
  return (
    <section className="grid gap-4 border-y border-border bg-muted px-4 py-4 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Fase actual
        </p>
        <h2 className="text-xl font-semibold">{phase}</h2>
        <p className="text-sm text-muted-foreground">
          La finestra de decisio associada es {decisionWindow}.
        </p>
      </div>
      <div className="flex gap-2 text-sm">
        <span className="rounded-md bg-surface px-3 py-2 font-medium">
          problemes abans que propostes
        </span>
        <span className="rounded-md bg-surface px-3 py-2 font-medium">
          100 punts de vot
        </span>
      </div>
    </section>
  );
}

export function PageHeader({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon?: "problems" | "proposals" | "results" | "report" | "vote";
}) {
  const Icon =
    icon === "problems"
      ? ClipboardList
      : icon === "results"
        ? BarChart3
        : icon === "report"
          ? FileText
          : Vote;

  return (
    <header className="mb-8 grid gap-4 md:grid-cols-[auto_1fr] md:items-start">
      <span className="grid size-12 place-items-center rounded-md bg-primary text-primary-foreground">
        <Icon size={23} aria-hidden />
      </span>
      <div>
        <h1 className="text-3xl font-semibold tracking-normal md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">
          {description}
        </p>
      </div>
    </header>
  );
}

export function StatGrid({
  stats,
}: {
  stats: Array<{ label: string; value: string; note?: string }>;
}) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-md border border-border bg-surface p-4"
        >
          <dt className="text-sm text-muted-foreground">{stat.label}</dt>
          <dd className="mt-2 text-2xl font-semibold">{stat.value}</dd>
          {stat.note ? (
            <p className="mt-1 text-xs text-muted-foreground">{stat.note}</p>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
