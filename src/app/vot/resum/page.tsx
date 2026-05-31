import { AppShell, PageHeader } from "@/components/app-shell";

export default function VoteSummaryPage() {
  return (
    <AppShell>
      <PageHeader
        title="Resum del vot"
        description="El ballot enviat queda bloquejat i conserva snapshot de centre, territori, perfil i etapa."
        icon="vote"
      />
      <section className="rounded-md border border-border bg-surface p-5">
        <p className="text-sm text-muted-foreground">
          Encara no hi ha cap vot enviat en aquesta sessio local.
        </p>
      </section>
    </AppShell>
  );
}
