import { AppShell, PageHeader } from "@/components/app-shell";
import { ProposalDraftForm } from "@/components/proposal-draft-form";
import { listProblems } from "@/lib/repositories/public-read";

export default async function NewProposalPage() {
  const problems = await listProblems();

  return (
    <AppShell>
      <PageHeader
        title="Nova proposta"
        description="Comenca amb un esborrany petit, pero vincula'l a un problema prevalent abans de demanar que arribi al ballot."
        icon="proposals"
      />
      <ProposalDraftForm problems={problems} />
    </AppShell>
  );
}
