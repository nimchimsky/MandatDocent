import { AdminSection } from "@/components/admin-section";

export default function AdminImportCentresPage() {
  return (
    <AdminSection
      title="Importacio de centres"
      description="L'importador valida camps critics, no duplica files i registra files vistes, inserides i actualitzades."
    >
      <form className="grid max-w-2xl gap-4 rounded-md border border-border bg-surface p-5">
        <label className="grid gap-2 text-sm font-medium">
          URL o fitxer CSV
          <input className="rounded-md border border-border bg-background px-3 py-2" />
        </label>
        <button className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Executa import
        </button>
      </form>
    </AdminSection>
  );
}
