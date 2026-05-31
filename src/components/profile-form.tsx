"use client";

import { useActionState } from "react";
import { updateProfileFromForm, type FormActionState } from "@/app/actions";
import { ActionMessage } from "@/components/action-message";
import type { CentreReadModel } from "@/lib/read-models";

const initialState: FormActionState = { ok: false };

const profileOptions = [
  ["primary_teacher", "docent primaria"],
  ["secondary_teacher", "docent secundaria"],
  ["fp_teacher", "docent FP"],
  ["orientation_professional", "orientacio"],
  ["social_educator", "educacio social"],
  ["support_staff", "suport educatiu"],
  ["administration_services", "administracio i serveis"],
  ["other_education_staff", "altre personal educatiu"],
];

export function ProfileForm({ centres }: { centres: CentreReadModel[] }) {
  const [state, formAction, pending] = useActionState(
    updateProfileFromForm,
    initialState,
  );

  return (
    <form action={formAction} className="grid max-w-3xl gap-5 rounded-md border border-border bg-surface p-5">
      <ActionMessage state={state} />
      <label className="grid gap-2 text-sm font-medium">
        Centre principal
        <select
          name="centreId"
          required
          className="rounded-md border border-border bg-background px-3 py-2"
        >
          <option value="">Selecciona centre</option>
          {centres.map((centre) => (
            <option key={centre.id} value={centre.id}>
              {centre.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Perfil professional
        <select
          name="professionalProfile"
          required
          className="rounded-md border border-border bg-background px-3 py-2"
        >
          <option value="">Selecciona perfil</option>
          {profileOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input
          name="privacyAcknowledged"
          type="checkbox"
          required
          className="mt-1 size-4"
        />
        <span>
          He llegit l&apos;avis de privacitat i no introduire dades personals
          identificables en problemes, reptes o propostes.
        </span>
      </label>
      <button
        disabled={pending}
        className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
      >
        {pending ? "Desant..." : "Desa perfil"}
      </button>
    </form>
  );
}
