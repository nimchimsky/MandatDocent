"use client";

import { useActionState } from "react";
import {
  closePhaseFromForm,
  createCostAssumptionVersionFromForm,
  decideMergeFromForm,
  openPhaseFromForm,
  proposeMergeFromForm,
  updateTrackingResponseFromForm,
  verifyDocumentedEvidenceFromForm,
  type FormActionState,
} from "@/app/actions";
import { ActionMessage } from "@/components/action-message";
import type { ProblemReadModel, ProposalReadModel } from "@/lib/read-models";

const initialState: FormActionState = { ok: false };
const phaseOptions = [
  "problems",
  "proposals",
  "deliberation",
  "consolidation",
  "budget_vote",
  "final_report",
  "tracking",
];

export function PhaseAdminForms() {
  const [openState, openAction, openPending] = useActionState(
    openPhaseFromForm,
    initialState,
  );
  const [closeState, closeAction, closePending] = useActionState(
    closePhaseFromForm,
    initialState,
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <AdminForm title="Obre fase" action={openAction} state={openState}>
        <PhaseFields />
        <SubmitButton pending={openPending} label="Obre fase" />
      </AdminForm>
      <AdminForm title="Tanca fase" action={closeAction} state={closeState}>
        <PhaseFields />
        <SubmitButton pending={closePending} label="Tanca fase" />
      </AdminForm>
    </div>
  );
}

export function EvidenceVerificationForm({
  problems,
}: {
  problems: ProblemReadModel[];
}) {
  const [state, action, pending] = useActionState(
    verifyDocumentedEvidenceFromForm,
    initialState,
  );

  return (
    <AdminForm title="Verifica evidencia documental" action={action} state={state}>
      <label className="grid gap-2 text-sm font-medium">
        Problema
        <select name="problemId" required className="rounded-md border border-border bg-background px-3 py-2">
          <option value="">Selecciona problema</option>
          {problems.map((problem) => (
            <option key={problem.id} value={problem.id}>
              {problem.title}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input name="verified" type="checkbox" className="size-4" />
        Marca com a evidencia verificada
      </label>
      <ReasonField />
      <SubmitButton pending={pending} label="Desa verificacio" />
    </AdminForm>
  );
}

export function MergeAdminForms({ proposals }: { proposals: ProposalReadModel[] }) {
  const [proposeState, proposeAction, proposePending] = useActionState(
    proposeMergeFromForm,
    initialState,
  );
  const [decideState, decideAction, decidePending] = useActionState(
    decideMergeFromForm,
    initialState,
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <AdminForm title="Proposa fusio" action={proposeAction} state={proposeState}>
        <ProposalSelect name="sourceProposalId" label="Proposta font" proposals={proposals} />
        <ProposalSelect name="targetProposalId" label="Proposta desti" proposals={proposals} />
        <label className="grid gap-2 text-sm font-medium">
          Justificacio publica
          <textarea
            name="publicRationale"
            required
            minLength={12}
            className="min-h-24 rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
        <SubmitButton pending={proposePending} label="Proposa fusio" />
      </AdminForm>
      <AdminForm title="Resol fusio" action={decideAction} state={decideState}>
        <label className="grid gap-2 text-sm font-medium">
          ID de fusio
          <input name="mergeId" required className="rounded-md border border-border bg-background px-3 py-2" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Decisio
          <select name="decision" className="rounded-md border border-border bg-background px-3 py-2">
            <option value="approved">aprovar</option>
            <option value="rejected">rebutjar</option>
          </select>
        </label>
        <ReasonField />
        <SubmitButton pending={decidePending} label="Resol fusio" />
      </AdminForm>
    </div>
  );
}

export function CostAssumptionForm() {
  const [state, action, pending] = useActionState(
    createCostAssumptionVersionFromForm,
    initialState,
  );

  return (
    <AdminForm title="Nova versio de suposit" action={action} state={state}>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="key" label="Clau" />
        <TextField name="labelCa" label="Etiqueta" />
        <TextField name="unit" label="Unitat" />
        <TextField name="valueEur" label="Valor EUR" type="number" />
        <TextField name="effectiveFrom" label="Efectiu des de" type="date" />
      </div>
      <label className="flex items-center gap-3 text-sm">
        <input name="locked" type="checkbox" defaultChecked className="size-4" />
        Bloquejat per autors
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Nota de canvi
        <textarea
          name="editNote"
          required
          minLength={8}
          className="min-h-20 rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <SubmitButton pending={pending} label="Crea versio" />
    </AdminForm>
  );
}

export function TrackingUpdateForm() {
  const [state, action, pending] = useActionState(
    updateTrackingResponseFromForm,
    initialState,
  );

  return (
    <AdminForm title="Actualitza seguiment" action={action} state={state}>
      <TextField name="responseId" label="ID resposta" />
      <label className="grid gap-2 text-sm font-medium">
        Estat
        <select name="status" className="rounded-md border border-border bg-background px-3 py-2">
          <option value="accepted">acceptada</option>
          <option value="partially_accepted">acceptada parcialment</option>
          <option value="rejected_with_reason">rebutjada amb motiu</option>
          <option value="no_response">sense resposta</option>
          <option value="implemented_with_evidence">implementada</option>
          <option value="broken_promise">promesa incomplerta</option>
        </select>
      </label>
      <TextField name="evidenceUrl" label="URL evidencia" type="url" required={false} />
      <label className="grid gap-2 text-sm font-medium">
        Resposta institucional
        <textarea
          name="responseText"
          className="min-h-24 rounded-md border border-border bg-background px-3 py-2"
        />
      </label>
      <SubmitButton pending={pending} label="Actualitza seguiment" />
    </AdminForm>
  );
}

function AdminForm({
  title,
  action,
  state,
  children,
}: {
  title: string;
  action: (formData: FormData) => void;
  state: FormActionState;
  children: React.ReactNode;
}) {
  return (
    <form action={action} className="grid gap-4 rounded-md border border-border bg-surface p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ActionMessage state={state} />
      {children}
    </form>
  );
}

function PhaseFields() {
  return (
    <>
      <label className="grid gap-2 text-sm font-medium">
        Fase
        <select name="phase" className="rounded-md border border-border bg-background px-3 py-2">
          {phaseOptions.map((phase) => (
            <option key={phase} value={phase}>
              {phase}
            </option>
          ))}
        </select>
      </label>
      <ReasonField />
    </>
  );
}

function ProposalSelect({
  name,
  label,
  proposals,
}: {
  name: string;
  label: string;
  proposals: ProposalReadModel[];
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <select name={name} required className="rounded-md border border-border bg-background px-3 py-2">
        <option value="">Selecciona proposta</option>
        {proposals.map((proposal) => (
          <option key={proposal.id} value={proposal.id}>
            {proposal.title}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReasonField() {
  return (
    <label className="grid gap-2 text-sm font-medium">
      Motiu public
      <textarea
        name="publicReason"
        required
        minLength={8}
        className="min-h-20 rounded-md border border-border bg-background px-3 py-2"
      />
    </label>
  );
}

function TextField({
  name,
  label,
  type = "text",
  required = true,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        className="rounded-md border border-border bg-background px-3 py-2"
      />
    </label>
  );
}

function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button
      disabled={pending}
      className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
    >
      {pending ? "Desant..." : label}
    </button>
  );
}
