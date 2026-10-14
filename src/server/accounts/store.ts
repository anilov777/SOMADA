import "server-only";
import { randomBytes } from "node:crypto";
import { demoAccounts, demoSubjectClasses } from "./seed";
import { buildAccountFromForm } from "@/features/accounts/account-form-data";
import { demoDashboardPaths, type DemoUser } from "@/features/demo-auth/types";
import { normalizeLogin } from "@/features/demo-auth/identity";
import { hashPassword, matchesPassword } from "@/server/auth/password";
import type { Account } from "@/features/accounts/types";
declare global {
    var prototypeAccounts: Account[] | undefined;
    var prototypePasswordHashes: Map<string, string> | undefined;
    var prototypeDeletedLogins: Set<string> | undefined;
}
const accounts = globalThis.prototypeAccounts ??= structuredClone(demoAccounts);
const credentials = globalThis.prototypePasswordHashes ??= new Map<string, string>();
const deleted = globalThis.prototypeDeletedLogins ??= new Set<string>();
const loginOf = (account: Account) => normalizeLogin(account.role === "classrep" ? account.accountId : account.email);
export function disabledAccount(login: string) {
    const normalized = normalizeLogin(login);
    return deleted.has(normalized) || accounts.some(row => loginOf(row) === normalized && row.status !== "active");
}
export function readAccounts() { return structuredClone(accounts); }
export function readSubjectClasses() { return structuredClone(demoSubjectClasses); }
export function saveAccountRecord(input: unknown) {
    if (!input || typeof input !== "object" || Array.isArray(input))
        throw new Error("Check account details.");
    const body = input as Record<string, unknown>;
    if (body.role !== "faculty" && body.role !== "classrep")
        throw new Error("Choose Faculty or Class Representative.");
    const existing = accounts.find(row => row.id === body.id);
    if (existing && existing.role !== body.role)
        throw new Error("An account role cannot be changed.");
    const form = new FormData();
    for (const [key, value] of Object.entries(body))
        if (typeof value === "string")
            form.set(key, value);
    if (Array.isArray(body.assignedSections))
        for (const value of body.assignedSections)
            if (typeof value === "string")
                form.append("assignedSections", value);
    const result = buildAccountFromForm(form, body.role, accounts, demoSubjectClasses, existing);
    if ("error" in result)
        throw new Error(result.error);
    const account = result.account;
    const domain = account.role === "faculty" ? "@nu-fairview.edu.ph" : "@student.nu-fairview.edu.ph";
    if (!account.email.endsWith(domain))
        throw new Error(`Use an email ending in ${domain}.`);
    const password = existing ? null : `Temp!${randomBytes(12).toString("base64url")}`;
    const hash = password ? hashPassword(password) : null;
    // Complete validation and hashing before mutating shared records.
    if (existing)
        accounts.splice(accounts.indexOf(existing), 1, account);
    else
        accounts.unshift(account);
    deleted.delete(loginOf(account));
    if (existing && loginOf(existing) !== loginOf(account))
        deleted.add(loginOf(existing));
    if (hash)
        credentials.set(account.id, hash);
    const credential = password ? {
        role: account.role,
        accountId: account.role === "faculty" ? account.email : account.accountId,
        password,
        deliverTo: account.role === "classrep" ? accounts.find(row => row.id === account.facultyId)?.fullName ?? "Assigned Faculty" : "Faculty account holder",
    } : null;
    return { account, credential };
}
export function deleteAccountRecord(id: string) {
    const index = accounts.findIndex(row => row.id === id);
    if (index < 0)
        throw new Error("Account not found.");
    if (accounts.some(row => row.role === "classrep" && row.facultyId === id))
        throw new Error("Reassign linked Class Representatives before deleting this Faculty.");
    deleted.add(loginOf(accounts[index]));
    accounts.splice(index, 1);
    credentials.delete(id);
}
export function managedUserById(principalId: string): DemoUser | null {
    const account = accounts.find(row => row.id === principalId);
    if (!account || account.status !== "active" || !credentials.has(account.id))
        return null;
    return { principalId: account.id, role: account.role, accountId: loginOf(account), displayName: account.fullName, initials: `${account.firstName[0]}${account.lastName[0]}`, dashboardPath: demoDashboardPaths[account.role] };
}
export function managedUser(accountId: string, password: string): DemoUser | null {
    const account = accounts.find(row => loginOf(row) === normalizeLogin(accountId));
    const hash = account && credentials.get(account.id);
    return account && hash && matchesPassword(password, hash) ? managedUserById(account.id) : null;
}
