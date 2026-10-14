import type { DemoRole } from "./types";

export const loginRoles = [
  { id: "classrep", label: "Class Representative", description: "Student access", icon: "cap" },
  { id: "faculty", label: "Faculty", description: "Professor / Instructor", icon: "book" },
  { id: "dean", label: "Dean", description: "College administration", icon: "shield" },
  { id: "laboratory", label: "Laboratory Personnel", description: "Head Lab / Physics Staff / Circuits Staff", icon: "flask" },
] as const;

export type LoginRole = typeof loginRoles[number]["id"];

export function isLoginRole(value: unknown): value is LoginRole {
  return loginRoles.some(role => role.id === value);
}

export function matchesLoginRole(selection: LoginRole, role: DemoRole): boolean {
  return selection === "laboratory"
    ? role === "headlab" || role === "physics-staff" || role === "circuits-staff"
    : selection === role;
}
