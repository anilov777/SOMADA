import OperationsPage from "@/features/prototype/operations-page";
import { requireDemoRole } from "@/server/auth/session";

export default async function CircuitsLaboratoryDashboard() {
  await requireDemoRole("circuits-staff");
  return <OperationsPage role="circuits-staff" laboratory="circuits" view="overview" />;
}
