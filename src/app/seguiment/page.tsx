import { AppShell, PageHeader } from "@/components/app-shell";
import { governmentResponseLabels } from "@/lib/labels";
import { listTrackingResponses } from "@/lib/repositories/public-read";

export default async function TrackingPage() {
  const trackingResponses = await listTrackingResponses();

  return (
    <AppShell>
      <PageHeader
        title="Seguiment institucional"
        description="Taula publica de resposta institucional per demanda. Els canvis admin queden registrats al log d'auditoria."
        icon="report"
      />
      <div className="overflow-x-auto rounded-md border border-border bg-surface">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">Seguiment institucional</caption>
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Demanda</th>
              <th className="p-3">Autoritat</th>
              <th className="p-3">Estat</th>
              <th className="p-3">Resposta</th>
              <th className="p-3">Actualitzat</th>
            </tr>
          </thead>
          <tbody>
            {trackingResponses.map((row) => (
              <tr key={row.proposal.id} className="border-t border-border">
                <td className="p-3 font-medium">{row.proposal.title}</td>
                <td className="p-3">{row.authority}</td>
                <td className="p-3">
                  {
                    governmentResponseLabels[
                      row.status as keyof typeof governmentResponseLabels
                    ]
                  }
                </td>
                <td className="p-3">{row.response}</td>
                <td className="p-3">{row.updatedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
