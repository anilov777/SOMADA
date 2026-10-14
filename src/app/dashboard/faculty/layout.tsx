import LabDashboardShell from "@/components/dashboard/lab-dashboard-shell";
import "@/features/lab-dashboard/dashboard.css";
import { requireDemoRole } from "@/server/auth/session";

export default async function FacultyLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDemoRole("faculty");
  return <LabDashboardShell user={user} role="faculty">{children}</LabDashboardShell>;
}
