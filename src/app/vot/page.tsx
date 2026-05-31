import { VoteClient } from "@/components/vote-client";
import { listProposals } from "@/lib/repositories/public-read";

export default async function VotePage() {
  const proposals = await listProposals();

  return <VoteClient proposals={proposals} />;
}
