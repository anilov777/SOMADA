import { redirect } from "next/navigation";
import { requireDemoRole } from "@/server/auth/session";

export default async function AdminDashboard() {
  await requireDemoRole("headlab");
  redirect("/dashboard/head-laboratory/account-management");
}
