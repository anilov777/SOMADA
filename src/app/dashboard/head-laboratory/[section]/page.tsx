import { notFound } from "next/navigation";
import { adminSections } from "@/components/admin/navigation";
import { requireDemoRole } from "@/server/auth/session";
import HeadlabInventoryPage from "@/features/staff/headlab-inventory-page";
import HeadlabSchedulePage from "@/features/lab-dashboard/headlab-schedule-page";
import OperationsPage from "@/features/prototype/operations-page";
import ProfilePage from "@/features/prototype/profile-page";
import AccountManagement from "@/features/accounts/account-management";

export function generateStaticParams() {
  return adminSections.filter(({ slug }) => slug !== "account-management").map(({ slug }) => ({ section: slug }));
}

export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  const user = await requireDemoRole("headlab");
  const { section } = await params;
  const item = adminSections.find(({ slug }) => slug === section && slug !== "account-management");
  if (!item) notFound();
  if (section === "inventory-overview") return <HeadlabInventoryPage />;
  if (section === "reservation-requests") return <OperationsPage role="headlab" view="requests" />;
  if (section === "schedule-management") return <HeadlabSchedulePage />;
  if (section === "overview") return <OperationsPage role="headlab" view="overview" />;
  if (section === "borrowing-returns") return <OperationsPage role="headlab" view="borrowing" />;
  if (section === "clearance-management") return <OperationsPage role="headlab" view="clearance" />;
  if (section === "daily-tasks") return <OperationsPage role="headlab" view="tasks" />;
  if (section === "physics-logs" || section === "circuits-logs") return <OperationsPage role="headlab" view="logs" laboratory={section === "physics-logs" ? "physics" : "circuits"} />;
  if (section === "waste-disposal") return <OperationsPage role="headlab" view="disposal" />;
  if (section === "notifications") return <OperationsPage role="headlab" view="notifications" />;
  if (section === "profile") return <ProfilePage user={user} />;
  if (section === "faculty-management" || section === "classrep-management") return <AccountManagement initialRole={section === "faculty-management" ? "faculty" : "classrep"} />;
  return <main className="admin-blank-page" aria-label={item.label} />;
}
