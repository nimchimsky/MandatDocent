import { AppShell, PageHeader } from "@/components/app-shell";

export default function ClaustreKitPage() {
  return (
    <AppShell>
      <PageHeader
        title="Kit de claustre"
        description="Guia imprimible per dedicar 30 minuts a detectar problemes, formular propostes i evitar dades personals."
        icon="report"
      />
      <section className="grid gap-4 md:grid-cols-2">
        {[
          "10 minuts: identificar problemes verificables",
          "10 minuts: redactar demanda completa i minim viable",
          "5 minuts: autoritat competent i cost",
          "5 minuts: riscos, reptes i indicador de seguiment",
        ].map((item) => (
          <div key={item} className="rounded-md border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold">{item}</h2>
            <div className="mt-4 h-28 rounded-md border border-dashed border-border bg-background" />
          </div>
        ))}
      </section>
    </AppShell>
  );
}
