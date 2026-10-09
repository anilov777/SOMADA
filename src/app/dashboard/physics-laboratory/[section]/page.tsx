import OperationsPage from "@/features/prototype/operations-page";
import { notFound } from "next/navigation";
import StaffInventoryPage from "@/features/staff/inventory-page";
import { staffNavigation } from "@/features/staff/config";
import { requireDemoRole } from "@/server/auth/session";
export function generateStaticParams() { return staffNavigation.filter(item => item.slug).map(({ slug }) => ({ section: slug })); }
export default async function PhysicsSection({ params }: { params: Promise<{ section: string }> }) {
  await requireDemoRole("physics-staff");
  const { section } = await params;
  if (!staffNavigation.some(item => item.slug === section && item.slug !== "")) notFound();
  if (section === "reservation-requests") return <OperationsPage role="physics-staff" laboratory="physics" view="requests" />;
  if (section === "borrowing-slip-records") return <OperationsPage role="physics-staff" laboratory="physics" view="borrowing" />;
  if (section === "laboratory-records") return <OperationsPage role="physics-staff" laboratory="physics" view="logs" />;
  if (section === "waste-disposal") return <OperationsPage role="physics-staff" laboratory="physics" view="disposal" />;
  if (section === "manage-inventory") return <StaffInventoryPage laboratory="physics" />;
  notFound();
}
