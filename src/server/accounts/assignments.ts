import "server-only";
import type { DemoUser } from "@/features/demo-auth/types";
import { readAccounts, readSubjectClasses } from "./store";
import { demoAssignedClasses, classesForOfficialBlocks, type AssignedClass } from "@/features/lab-dashboard/room-availability";
import { readOfficialBlocks } from "@/server/schedule/store";

const sameName = (left: string, right: string) => left.trim().replace(/\s+/g, " ").toLowerCase() === right.trim().replace(/\s+/g, " ").toLowerCase();
const laboratoryName = (subject: AssignedClass) => subject.laboratory === "physics" ? "Physics Lab" : "Circuits Lab";
type Reviewer = Pick<DemoUser, "principalId" | "accountId">;

function classFaculty(subject: AssignedClass): Reviewer | null {
    const matches = readAccounts().filter(account => account.role === "faculty" && account.laboratory === laboratoryName(subject) && account.assignedSections.includes(subject.section) && sameName(account.fullName, subject.faculty));
    if (matches.length)
        return matches.length === 1 && matches[0].status === "active" ? { principalId: matches[0].id, accountId: matches[0].email } : null;
    // Only the original timetable fixtures share the supplied Faculty demo login.
    const fixture = demoAssignedClasses.find(item => item.id === subject.id && item.laboratory === subject.laboratory && item.section === subject.section && sameName(item.faculty, subject.faculty));
    return fixture ? { principalId: "demo:faculty", accountId: "faculty@nu-fairview.edu.ph" } : null;
}

export function requestClasses(user: DemoUser, classes: readonly AssignedClass[]): AssignedClass[] {
    if (user.principalId === "demo:classrep")
        return classes.filter(subject => subject.id === "circuits-electronics");
    if (user.principalId === "demo:faculty")
        return classes.filter(subject => classFaculty(subject)?.principalId === user.principalId);
    const account = readAccounts().find(row => row.id === user.principalId && row.status === "active" && row.role === user.role);
    if (!account)
        return [];
    if (account.role === "faculty")
        return classes.filter(subject => classFaculty(subject)?.principalId === account.id);
    const assignment = readSubjectClasses().find(row => row.id === account.subjectClassId && row.facultyId === account.facultyId && row.section === account.section && row.laboratory === account.laboratory);
    return assignment ? classes.filter(subject => laboratoryName(subject) === account.laboratory && subject.section === account.section && sameName(subject.code, assignment.subjectCode) && classFaculty(subject)?.principalId === account.facultyId) : [];
}

export function requestReviewer(user: DemoUser, subject: AssignedClass): Reviewer {
    const reviewer = classFaculty(subject);
    const account = readAccounts().find(row => row.id === user.principalId && row.role === "classrep");
    if (!reviewer || (account?.role === "classrep" && reviewer.principalId !== account.facultyId))
        throw new Error("The assigned Faculty is unavailable. Contact Head Laboratory.");
    return reviewer;
}
export function representativeSections(user: DemoUser): ReadonlySet<string> {
    // The walkthrough representative follows its existing assigned timetable block.
    if (user.principalId === "demo:classrep")
        return new Set(classesForOfficialBlocks(readOfficialBlocks()).filter(subject => subject.id === "circuits-electronics").map(subject => subject.section));
    const account = readAccounts().find(row => row.id === user.principalId && row.role === "classrep");
    return new Set(account?.role === "classrep" ? [account.section] : []);
}
