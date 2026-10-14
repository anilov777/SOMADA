import LabDashboardShell from "@/components/dashboard/lab-dashboard-shell";
import "@/features/lab-dashboard/dashboard.css";
import { requireDemoRole } from "@/server/auth/session";

export default async function ClassRepLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDemoRole("classrep");
  return <LabDashboardShell user={user} role="classrep">{children}</LabDashboardShell>;
}
