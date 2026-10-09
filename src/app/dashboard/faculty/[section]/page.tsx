import BlankDashboardSection from "@/features/lab-dashboard/blank-section";
import FacultyServiceRequest from "@/features/lab-dashboard/faculty-service-request";
import { roleSections } from "@/features/lab-dashboard/config";
import { requireDemoRole } from "@/server/auth/session";
import ReservationsPage from "@/features/prototype/reservations-page";
import OperationsPage from "@/features/prototype/operations-page";
import HeadlabSchedulePage from "@/features/lab-dashboard/headlab-schedule-page";
import ProfilePage from "@/features/prototype/profile-page";

export function generateStaticParams() {
  return roleSections.faculty.map(({ slug }) => ({ section: slug }));
}

export default async function FacultySection({ params }: { params: Promise<{ section: string }> }) {
  const user = await requireDemoRole("faculty");
  const { section } = await params;
  if (section === "service-request") return <FacultyServiceRequest />;
  if (section === "reservation-status") return <ReservationsPage role="faculty" />;
  if (section === "request-review") return <ReservationsPage role="faculty" review />;
  if (section === "borrowing-slips") return <OperationsPage role="faculty" view="borrowing" />;
  if (section === "schedule") return <HeadlabSchedulePage readOnly />;
  if (section === "notifications") return <OperationsPage role="faculty" view="notifications" />;
  if (section === "profile") return <ProfilePage user={user} />;
  return <BlankDashboardSection role="faculty" section={section} />;
}
