import { requireDemoRole } from "@/server/auth/session";
import ProfilePage from "@/features/prototype/profile-page";
export default async function Profile() { return <ProfilePage user={await requireDemoRole("circuits-staff")} />; }
