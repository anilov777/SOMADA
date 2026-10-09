import AdminShell from "@/components/admin/admin-shell";
import { requireDemoRole } from "@/server/auth/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDemoRole("headlab");
  return <AdminShell user={user}>{children}</AdminShell>;
}
