"use client";

import { useMemo, useState } from "react";
import { saveDraftBallot, submitBallot, type FormActionState } from "@/app/actions";
import { AppShell, PageHeader } from "@/components/app-shell";
import { ActionMessage } from "@/components/action-message";
import { ballotInputFromAllocations } from "@/lib/form-parsers";
import type { ProposalReadModel } from "@/lib/read-models";

export function VoteClient({ proposals }: { proposals: ProposalReadModel[] }) {
  const eligible = proposals.filter(
    (proposal) => proposal.readiness.ballotEligibilityStatus === "eligible",
  );
  const [allocations, setAllocations] = useState<Record<string, number>>(
    Object.fromEntries(eligible.map((proposal) => [proposal.id, 0])),
  );
  const [state, setState] = useState<FormActionState>({ ok: false });
  const [pending, setPending] = useState<"draft" | "submitted" | null>(null);
  const total = useMemo(
    () => Object.values(allocations).reduce((sum, points) => sum + points, 0),
    [allocations],
  );
  const remaining = 100 - total;

  return (
    <AppShell>
      <PageHeader
        title="Vot pressupostari"
        description="Assigna 100 punts. Cap proposta pot rebre mes de 40 punts i l'enviament final ha de sumar exactament 100."
        icon="vote"
      />
      <ActionMessage state={state} />
      <div className="grid gap-4">
        {eligible.map((proposal) => (
          <section
            key={proposal.id}
            className="grid gap-4 rounded-md border border-border bg-surface p-5 md:grid-cols-[1fr_180px] md:items-center"
          >
            <div>
              <h2 className="text-lg font-semibold">{proposal.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {proposal.summary}
              </p>
            </div>
            <label className="grid gap-2 text-sm font-medium">
              Punts
              <input
                type="number"
                min={0}
                max={40}
                value={allocations[proposal.id]}
                onChange={(event) => {
                  const value = Math.max(
                    0,
                    Math.min(40, Number(event.target.value)),
                  );
                  setAllocations((current) => ({
                    ...current,
                    [proposal.id]: value,
                  }));
                }}
                className="rounded-md border border-border bg-background px-3 py-2"
              />
            </label>
          </section>
        ))}
      </div>
      <div className="sticky bottom-0 mt-6 rounded-md border border-border bg-surface p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <p className="font-semibold">
            {remaining >= 0
              ? `${remaining} punts restants`
              : "La suma supera 100 punts"}
          </p>
          <button
            disabled={remaining !== 0}
            onClick={async () => {
              setPending("submitted");
              const result = await submitBallot(ballotInputFromAllocations(allocations));
              setState(result.ok
                ? { ok: true, message: result.message, id: undefined }
                : { ok: false, error: result.error, fieldErrors: result.fieldErrors });
              setPending(null);
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending === "submitted" ? "Enviant..." : "Envia vot"}
          </button>
          <button
            type="button"
            disabled={remaining < 0 || pending !== null}
            onClick={async () => {
              setPending("draft");
              const result = await saveDraftBallot(ballotInputFromAllocations(allocations));
              setState(result.ok
                ? { ok: true, message: "Esborrany de vot desat.", id: undefined }
                : { ok: false, error: result.error, fieldErrors: result.fieldErrors });
              setPending(null);
            }}
            className="rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending === "draft" ? "Desant..." : "Desa esborrany"}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
