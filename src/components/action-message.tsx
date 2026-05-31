import type { FormActionState } from "@/app/actions";

export function ActionMessage({ state }: { state: FormActionState }) {
  if (!state.message && !state.error) return null;

  return (
    <div
      role="status"
      className={
        state.ok
          ? "rounded-md border border-primary/30 bg-primary/10 p-3 text-sm text-primary"
          : "rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
      }
    >
      {state.ok ? state.message : state.error}
      {!state.ok && state.fieldErrors ? (
        <ul className="mt-2 list-inside list-disc">
          {Object.entries(state.fieldErrors).flatMap(([field, errors]) =>
            errors.map((error) => <li key={`${field}-${error}`}>{field}: {error}</li>),
          )}
        </ul>
      ) : null}
    </div>
  );
}
