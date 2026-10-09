import BlankDashboardSection from "@/features/lab-dashboard/blank-section";
import { roleRouteAliases, roleSections } from "@/features/lab-dashboard/config";
import { requireDemoRole } from "@/server/auth/session";
import LaboratoryServiceRequest from "@/features/lab-dashboard/laboratory-service-request";
import ReservationsPage from "@/features/prototype/reservations-page";
import OperationsPage from "@/features/prototype/operations-page";
import HeadlabSchedulePage from "@/features/lab-dashboard/headlab-schedule-page";
import ProfilePage from "@/features/prototype/profile-page";

export function generateStaticParams() {
  return [...roleSections.classrep.map(({ slug }) => ({ section: slug })), ...Object.keys(roleRouteAliases.classrep).map((section) => ({ section }))];
}

export default async function ClassRepSection({ params }: { params: Promise<{ section: string }> }) {
  const user = await requireDemoRole("classrep");
  const { section } = await params;
  if (section === "service-request") return <LaboratoryServiceRequest />;
  if (section === "my-reservations") return <ReservationsPage role="classrep" />;
  if (section === "borrowing-slips") return <OperationsPage role="classrep" view="borrowing" />;
  if (section === "clearance-status") return <OperationsPage role="classrep" view="clearance" />;
  if (section === "schedule") return <HeadlabSchedulePage readOnly />;
  if (section === "notifications") return <OperationsPage role="classrep" view="notifications" />;
  if (section === "profile") return <ProfilePage user={user} />;
  return <BlankDashboardSection role="classrep" section={section} />;
}
