import "@/components/dashboard/dashboard-primitives.css";
import { requireDemoSession } from "@/server/auth/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireDemoSession();
  return children;
}
