import { requireDemoRole } from "@/server/auth/session";
import ProfilePage from "@/features/prototype/profile-page";
export default async function DeanProfilePage() {
  return <ProfilePage user={await requireDemoRole("dean")} />;
}
