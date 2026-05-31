import { AdminSection } from "@/components/admin-section";
import { TrackingUpdateForm } from "@/components/admin-forms";
import TrackingPage from "../../seguiment/page";

export default function AdminTrackingPage() {
  return (
    <>
      <AdminSection
        title="Seguiment admin"
        description="Actualitza l'estat institucional d'una demanda. Cada canvi queda registrat al log d'auditoria."
      >
        <TrackingUpdateForm />
      </AdminSection>
      <TrackingPage />
    </>
  );
}
