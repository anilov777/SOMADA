import LabDashboardShell from "@/components/dashboard/lab-dashboard-shell";
import { requireDemoRole } from "@/server/auth/session";
import "@/features/lab-dashboard/dashboard.css";

export default async function DeanLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDemoRole("dean");
  return <LabDashboardShell user={user} role="dean">{children}</LabDashboardShell>;
}
