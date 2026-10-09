import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { demoDashboardPaths, type DemoRole, type DemoUser } from "@/features/demo-auth/types";
import { fixedIdentities, fixedPrincipal, normalizeLogin } from "@/features/demo-auth/identity";
import { disabledAccount, managedUser, managedUserById } from "@/server/accounts/store";
import { matchesFixedPassword } from "./password";
export const DEMO_SESSION_COOKIE = "somada_demo_session";
export const DEMO_SESSION_SECONDS = 8 * 60 * 60;
type StoredSession = {
    principalId: string;
    role: DemoRole;
    expiresAt: number;
};
declare global {
    var somadaDemoSessions: Map<string, StoredSession> | undefined;
}
const sessions = globalThis.somadaDemoSessions ??= new Map<string, StoredSession>();
function publicUser(identity: typeof fixedIdentities[number]): DemoUser {
    return { ...identity, principalId: fixedPrincipal(identity.role), dashboardPath: demoDashboardPaths[identity.role] };
}
export function authenticateDemo(accountId: string, password: string): DemoUser | null {
    const login = normalizeLogin(accountId);
    const identity = fixedIdentities.find(item => item.accountId === login);
    if (identity)
        return !disabledAccount(login) && matchesFixedPassword(identity.role, password) ? publicUser(identity) : null;
    return managedUser(login, password);
}
export function createDemoSession(user: DemoUser): string {
    const now = Date.now();
    for (const [token, session] of sessions)
        if (session.expiresAt <= now)
            sessions.delete(token);
    const token = randomBytes(32).toString("base64url");
    sessions.set(token, { principalId: user.principalId, role: user.role, expiresAt: now + DEMO_SESSION_SECONDS * 1000 });
    return token;
}
export function deleteDemoSession(token: string | undefined) {
    if (token)
        sessions.delete(token);
}
export function readDemoSession(token: string | undefined): DemoUser | null {
    if (!token)
        return null;
    const session = sessions.get(token);
    if (!session)
        return null;
    if (!session.principalId || session.expiresAt <= Date.now()) {
        sessions.delete(token);
        return null;
    }
    const identity = fixedIdentities.find(item => fixedPrincipal(item.role) === session.principalId);
    const user = identity ? (disabledAccount(identity.accountId) ? null : publicUser(identity)) : managedUserById(session.principalId);
    if (!user || user.role !== session.role) {
        sessions.delete(token);
        return null;
    }
    return user;
}
export async function getDemoSession(): Promise<DemoUser | null> {
    return readDemoSession((await cookies()).get(DEMO_SESSION_COOKIE)?.value);
}
export async function requireDemoSession(): Promise<DemoUser> {
    const user = await getDemoSession();
    if (!user)
        redirect("/");
    return user;
}
export async function requireDemoRole(role: DemoRole): Promise<DemoUser> {
    const user = await requireDemoSession();
    if (user.role !== role)
        redirect(user.dashboardPath);
    return user;
}
