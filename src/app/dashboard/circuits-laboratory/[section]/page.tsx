import OperationsPage from "@/features/prototype/operations-page";
import { notFound } from "next/navigation";
import StaffInventoryPage from "@/features/staff/inventory-page";
import { staffNavigation } from "@/features/staff/config";
import { requireDemoRole } from "@/server/auth/session";
export function generateStaticParams() { return staffNavigation.filter(item => item.slug).map(({ slug }) => ({ section: slug })); }
export default async function CircuitsSection({ params }: { params: Promise<{ section: string }> }) {
  await requireDemoRole("circuits-staff");
  const { section } = await params;
  if (!staffNavigation.some(item => item.slug === section && item.slug !== "")) notFound();
  if (section === "reservation-requests") return <OperationsPage role="circuits-staff" laboratory="circuits" view="requests" />;
  if (section === "borrowing-slip-records") return <OperationsPage role="circuits-staff" laboratory="circuits" view="borrowing" />;
  if (section === "laboratory-records") return <OperationsPage role="circuits-staff" laboratory="circuits" view="logs" />;
  if (section === "waste-disposal") return <OperationsPage role="circuits-staff" laboratory="circuits" view="disposal" />;
  if (section === "manage-inventory") return <StaffInventoryPage laboratory="circuits" />;
  notFound();
}
