import AdminShell from "@/components/admin/admin-shell";
import { requireDemoRole } from "@/server/auth/session";
import { staffWorkspace } from "@/features/staff/config";
import "@/features/staff/staff.css";

export default async function PhysicsLaboratoryLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDemoRole("physics-staff");
  return <AdminShell user={user} workspace={staffWorkspace("physics")}>{children}</AdminShell>;
}
