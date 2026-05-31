"use client";

import { useActionState } from "react";
import { createProposalDraftFromForm, type FormActionState } from "@/app/actions";
import { ActionMessage } from "@/components/action-message";
import type { ProblemReadModel } from "@/lib/read-models";

const initialState: FormActionState = { ok: false };

export function ProposalDraftForm({ problems }: { problems: ProblemReadModel[] }) {
  const [state, formAction, pending] = useActionState(
    createProposalDraftFromForm,
    initialState,
  );

  return (
    <form action={formAction} className="grid gap-5 rounded-md border border-border bg-surface p-5">
      <ActionMessage state={state} />
      <label className="grid gap-2 text-sm font-medium">
        Titol
        <input
          name="title"
          required
          minLength={5}
          className="rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Resum
        <textarea
          name="summary"
          required
          minLength={10}
          className="min-h-28 rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Problema vinculat
        <select
          name="problemId"
          required
          className="rounded-md border border-border bg-background px-3 py-2"
        >
          <option value="">Selecciona problema</option>
          {problems.map((problem) => (
            <option key={problem.id} value={problem.id}>
              {problem.title}
            </option>
          ))}
        </select>
      </label>
      <button
        disabled={pending}
        className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Creant..." : "Crea esborrany"}
      </button>
    </form>
  );
}
