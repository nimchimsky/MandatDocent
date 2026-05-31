import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  CircleDollarSign,
  GitMerge,
  ShieldCheck,
} from "lucide-react";
import {
  consensusLabels,
  evidenceLabels,
  formatCurrency,
  formatPercent,
  mandateLabels,
} from "@/lib/labels";
import type { ProblemReadModel, ProposalReadModel } from "@/lib/read-models";

type Problem = ProblemReadModel;
type Proposal = ProposalReadModel;

export function EvidenceBadge({ level }: { level: Problem["evidenceLevel"] }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-semibold">
      <ShieldCheck size={14} aria-hidden />
      {level ? evidenceLabels[level] : "sense evidencia"}
    </span>
  );
}

export function ProblemCard({ problem }: { problem: Problem }) {
  return (
    <article className="rounded-md border border-border bg-surface p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{problem.category}</p>
          <h2 className="mt-1 text-xl font-semibold">
            <Link href={`/problemes/${problem.id}`}>{problem.title}</Link>
          </h2>
        </div>
        <EvidenceBadge level={problem.evidenceLevel} />
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {problem.description}
      </p>
      <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
        <Metric label="centres" value={problem.centres.toString()} />
        <Metric label="comarques" value={problem.comarques.toString()} />
        <Metric label="serveis" value={problem.services.toString()} />
      </dl>
      <button className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
        Aixo tambe passa al meu centre
      </button>
    </article>
  );
}

export function ProposalCard({ proposal }: { proposal: Proposal }) {
  return (
    <article className="rounded-md border border-border bg-surface p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{proposal.category}</p>
          <h2 className="mt-1 text-xl font-semibold">
            <Link href={`/propostes/${proposal.id}`}>{proposal.title}</Link>
          </h2>
        </div>
        <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
          {proposal.readiness.ballotEligibilityStatus === "eligible"
            ? "elegible"
            : "en preparacio"}
        </span>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {proposal.summary}
      </p>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Metric
          label="cost primer any"
          value={formatCurrency(proposal.cost.estimatedFirstYearCostEur)}
        />
        <Metric
          label="reach"
          value={formatPercent(proposal.result.reach)}
        />
        <Metric
          label="mandat"
          value={mandateLabels[proposal.result.mandateStrength]}
        />
      </div>
      <div className="mt-5 flex flex-wrap gap-2 text-xs">
        {proposal.linkedProblems.map((problem) => (
          <span key={problem.id} className="rounded-md bg-muted px-2 py-1">
            {problem.title}
          </span>
        ))}
      </div>
    </article>
  );
}

export function ReadinessPanel({ proposal }: { proposal: Proposal }) {
  return (
    <section className="rounded-md border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        <BadgeCheck size={18} className="text-primary" aria-hidden />
        <h2 className="text-lg font-semibold">Readiness</h2>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold">Complet</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {proposal.readiness.completeFields.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Pendent</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {proposal.readiness.missingFields.length ? (
              proposal.readiness.missingFields.map((field) => (
                <li key={field}>{field}</li>
              ))
            ) : (
              <li>Cap camp pendent</li>
            )}
          </ul>
        </div>
      </div>
      {proposal.readiness.antiVaguenessWarning ? (
        <p className="mt-4 rounded-md bg-muted p-3 text-sm">
          {proposal.readiness.antiVaguenessReason}
        </p>
      ) : null}
    </section>
  );
}

export function CostRealismCard({ proposal }: { proposal: Proposal }) {
  return (
    <section className="rounded-md border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        <CircleDollarSign size={18} className="text-primary" aria-hidden />
        <h2 className="text-lg font-semibold">Costos transparents</h2>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <Metric
          label="cost anual"
          value={formatCurrency(proposal.cost.estimatedAnnualCostEur)}
        />
        <Metric
          label="cost puntual"
          value={formatCurrency(proposal.cost.estimatedOneOffCostEur)}
        />
        <Metric
          label="primer any"
          value={formatCurrency(proposal.cost.estimatedFirstYearCostEur)}
        />
        <Metric label="realism" value={proposal.cost.realism} />
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">
        Aquesta es una estimacio transparent basada en suposits visibles. No es
        una certificacio pressupostaria oficial.
      </p>
    </section>
  );
}

export function ConsensusMetricsCard({ proposal }: { proposal: Proposal }) {
  return (
    <section className="rounded-md border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        <GitMerge size={18} className="text-primary" aria-hidden />
        <h2 className="text-lg font-semibold">Consens i mandat</h2>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="punts" value={proposal.result.totalPoints.toString()} />
        <Metric label="reach" value={formatPercent(proposal.result.reach)} />
        <Metric
          label="consens"
          value={consensusLabels[proposal.result.consensusTier]}
        />
        <Metric
          label="forca"
          value={mandateLabels[proposal.result.mandateStrength]}
        />
      </dl>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {proposal.result.dimensions.map((dimension) => (
          <div key={dimension.dimension} className="rounded-md bg-muted p-3">
            <h3 className="text-sm font-semibold">{dimension.dimension}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {dimension.status === "ok"
                ? `equilibri ${formatPercent(dimension.evennessRatio ?? 0)}`
                : "dades insuficients"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ChallengeSummary() {
  return (
    <section className="rounded-md border border-border bg-surface p-5">
      <div className="flex items-center gap-2">
        <AlertTriangle size={18} className="text-accent" aria-hidden />
        <h2 className="text-lg font-semibold">Reptes estructurats</h2>
      </div>
      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        <li>Risc de cost infraestimat revisat per admin.</li>
        <li>Autoritat competent confirmada abans de ballot.</li>
        <li>Resposta de l&apos;autor visible sense dades personals.</li>
      </ul>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted p-3">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-base font-semibold">{value}</dd>
    </div>
  );
}
