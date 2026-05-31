"use client";

import { useActionState } from "react";
import { createProblemFromForm, type FormActionState } from "@/app/actions";
import { ActionMessage } from "@/components/action-message";

const initialState: FormActionState = { ok: false };

export function ProblemForm() {
  const [state, formAction, pending] = useActionState(
    createProblemFromForm,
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
          minLength={8}
          className="rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Descripcio
        <textarea
          name="description"
          required
          minLength={20}
          className="min-h-36 rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">
          Etapa
          <select name="stageScope" className="rounded-md border border-border bg-background px-3 py-2">
            <option value="both">totes</option>
            <option value="primary">primaria</option>
            <option value="secondary">secundaria</option>
          </select>
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Abast percebut
          <select name="perceivedScope" className="rounded-md border border-border bg-background px-3 py-2">
            <option value="centre">centre</option>
            <option value="comarca">comarca</option>
            <option value="servei">servei</option>
            <option value="catalunya">Catalunya</option>
          </select>
        </label>
      </div>
      <label className="grid gap-2 text-sm font-medium">
        Evidencia documentada opcional
        <textarea
          name="documentedEvidence"
          className="min-h-20 rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input
          name="confirmForMyCentre"
          type="checkbox"
          defaultChecked
          className="mt-1 size-4"
        />
        <span>Confirmo que aquest problema passa al meu centre.</span>
      </label>
      <button
        disabled={pending}
        className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Creant..." : "Crea problema"}
      </button>
    </form>
  );
}
