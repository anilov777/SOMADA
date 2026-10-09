import { redirect } from "next/navigation";
import { requireDemoRole } from "@/server/auth/session";

export default async function HeadLaboratoryDashboard() {
  await requireDemoRole("headlab");
  redirect("/dashboard/head-laboratory/overview");
}
