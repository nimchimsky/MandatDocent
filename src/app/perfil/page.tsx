import { AppShell, PageHeader } from "@/components/app-shell";
import { ProfileForm } from "@/components/profile-form";
import { listCentres } from "@/lib/repositories/public-read";

export default async function ProfilePage() {
  const centres = await listCentres();

  return (
    <AppShell>
      <PageHeader
        title="Perfil professional"
        description="El perfil vincula cada participacio a centre, etapa i perfil professional. Els canvis queden registrats i no es publiquen noms."
        icon="proposals"
      />
      <ProfileForm centres={centres} />
    </AppShell>
  );
}
