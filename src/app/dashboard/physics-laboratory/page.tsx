import OperationsPage from "@/features/prototype/operations-page";
import { requireDemoRole } from "@/server/auth/session";

export default async function PhysicsLaboratoryDashboard() {
  await requireDemoRole("physics-staff");
  return <OperationsPage role="physics-staff" laboratory="physics" view="overview" />;
}
