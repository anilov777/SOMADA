import "server-only";
import type { DemoUser } from "@/features/demo-auth/types";
import { readAccounts } from "./store";
export function representativeSections(user: DemoUser): ReadonlySet<string> {
    // The fixed walkthrough representative belongs to the timetable's CPE22A fixture.
    if (user.principalId === "demo:classrep")
        return new Set(["CPE22A"]);
    const account = readAccounts().find(row => row.id === user.principalId && row.role === "classrep");
    return new Set(account?.role === "classrep" ? [account.section] : []);
}
