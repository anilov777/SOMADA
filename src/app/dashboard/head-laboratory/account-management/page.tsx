import AccountManagement from "@/features/accounts/account-management";
import { requireDemoRole } from "@/server/auth/session";

export default async function AccountManagementPage() {
  await requireDemoRole("headlab");
  return <AccountManagement />;
}
