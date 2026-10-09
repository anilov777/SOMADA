import type { DemoRole, DemoUser } from "./types";

// Login labels are public identifiers. Passwords are configured only on the server.
export const fixedIdentities = [
  { role: "dean", accountId: "dean@nu-fairview.edu.ph", displayName: "Dean Demo", initials: "DN" },
  { role: "headlab", accountId: "headlab@nu-fairview.edu.ph", displayName: "Head Laboratory Demo", initials: "HL" },
  { role: "faculty", accountId: "faculty@nu-fairview.edu.ph", displayName: "Faculty Demo", initials: "FD" },
  { role: "classrep", accountId: "2024-1031816", displayName: "Class Representative Demo", initials: "CR" },
  { role: "physics-staff", accountId: "physics@nu-fairview.edu.ph", displayName: "Physics Laboratory Staff Demo", initials: "PS" },
  { role: "circuits-staff", accountId: "circuits@nu-fairview.edu.ph", displayName: "Circuits Laboratory Staff Demo", initials: "CS" },
] satisfies Omit<DemoUser, "dashboardPath" | "principalId">[];

export const normalizeLogin = (login: string) => login.trim().toLowerCase();
export const fixedPrincipal = (role: DemoRole) => `demo:${role}`;
export function isReservedLogin(login: string) {
  return fixedIdentities.some(identity => identity.accountId === normalizeLogin(login));
}

export function canRetainReservedLogin(login: string, id?: string) {
  return id === "demo-classrep-1" && normalizeLogin(login) === "2024-1031816";
}
