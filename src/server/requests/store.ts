import "server-only";
import { randomUUID } from "node:crypto";
import type { DemoUser } from "@/features/demo-auth/types";
import { createDemoRequestSnapshot, type ServiceRequestDraft } from "@/features/lab-dashboard/request-review";
import { createFacultyDemoSnapshot, type FacultyRequestDraft } from "@/features/lab-dashboard/faculty-request-model";
import type { DemoRequestRecord } from "@/features/demo-requests/types";
import { staffLaboratory, readInventorySummary } from "@/server/inventory/store";
import { readOfficialBlocks } from "@/server/schedule/store";
import { requestClasses, requestReviewer } from "@/server/accounts/assignments";
import { classesForOfficialBlocks, roomBlocksForDate, timeToMinutes, scheduleDraftError, rangesOverlap, type ScheduleDraft, type AvailabilityBlock } from "@/features/lab-dashboard/room-availability";
declare global {
    var laboratoryDemoRequests: Map<string, DemoRequestRecord> | undefined;
}
const requests = globalThis.laboratoryDemoRequests ??= new Map<string, DemoRequestRecord>();
export function reservationBlocks(): AvailabilityBlock[] {
    return [...requests.values()].filter((record) => !["Rejected", "Cancelled", "Completed"].includes(record.status)).map((record) => {
        const { schedule } = record.snapshot;
        return { id: `reservation-${record.reference}`, roomId: schedule.roomId, date: schedule.date, start: timeToMinutes(schedule.startTime)!, end: timeToMinutes(schedule.endTime)!, kind: record.status === "Approved" ? "approved" as const : "pending" as const, title: record.status === "Approved" ? "Reserved request" : "Pending request", section: record.requester.displayName, reference: record.reference };
    });
}
// Check JSON shape before using the shared form validators. Only accepted fields
// enter a snapshot; identities, routing, status and references are server-derived.
function object(value: unknown): Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw new Error("Invalid request details.");
    return value as Record<string, unknown>;
}
function string(value: unknown, limit = 1000): string {
    if (typeof value !== "string" || value.length > limit)
        throw new Error("Invalid request text.");
    return value;
}
export function submitRequest(user: DemoUser, input: unknown): DemoRequestRecord {
    if (user.role !== "faculty" && user.role !== "classrep")
        throw new Error("Only Faculty and Class Representatives can submit requests.");
    if (requests.size >= 1000)
        throw new Error("The demo request store is full. Restart the server to reset it.");
    const body = object(input), schedule = object(body.schedule);
    if (body.laboratory !== "physics" && body.laboratory !== "circuits")
        throw new Error("Choose a laboratory.");
    if (body.scheduleType !== "ON_SCHEDULE" && body.scheduleType !== "OUT_OF_SCHEDULE")
        throw new Error("Choose a schedule type.");
    if (schedule.requestFor !== "ONE_TIME" || !Array.isArray(body.items) || body.items.length > 100)
        throw new Error("Invalid schedule or equipment details.");
    const common = {
        laboratory: body.laboratory, scheduleType: body.scheduleType,
        schedule: { classId: string(schedule.classId, 100), roomId: string(schedule.roomId, 100), requestFor: "ONE_TIME" as const, date: string(schedule.date, 10), startTime: string(schedule.startTime, 5), endTime: string(schedule.endTime, 5) },
        notes: string(body.notes),
        items: body.items.map((value, index) => {
            const item = object(value);
            if ((item.kind !== "Equipment" && item.kind !== "Material") || typeof item.quantity !== "number")
                throw new Error("Invalid equipment details.");
            return { rowId: index + 1, kind: item.kind, name: string(item.name, 120), quantity: item.quantity, ...(item.catalogId === undefined ? {} : { catalogId: string(item.catalogId, 100) }) };
        }),
    };
    let snapshot: DemoRequestRecord["snapshot"], recipient: DemoRequestRecord["recipient"];
    const official = readOfficialBlocks();
    const classes = requestClasses(user, classesForOfficialBlocks(official));
    const blocks = roomBlocksForDate(common.schedule.roomId, common.schedule.date, official, reservationBlocks());
    if (user.role === "classrep") {
        if (!Array.isArray(body.students) || body.students.length > 100 || (body.requestType !== "GROUP" && body.requestType !== "STUDENT_ONLY") || ![null, "FACULTY", "DEAN"].includes(body.approver as null | string))
            throw new Error("Invalid students or approval recipient.");
        if (body.scheduleType === "OUT_OF_SCHEDULE" && body.approver === "DEAN" && body.facultyUnavailable !== true)
            throw new Error("Confirm that the assigned Faculty is unavailable before routing to Dean.");
        snapshot = createDemoRequestSnapshot({ ...common, requestType: body.requestType, approver: body.approver, facultyUnavailable: body.facultyUnavailable === true, students: body.students.map((value) => { const student = object(value); return { name: string(student.name, 120), studentId: string(student.studentId, 12) }; }) } as ServiceRequestDraft, blocks, classes);
        recipient = snapshot.recipient.role;
    }
    else {
        snapshot = createFacultyDemoSnapshot({ ...common, activityType: body.activityType } as FacultyRequestDraft, blocks, classes);
        recipient = snapshot.recipient;
    }
    const assignedClass = classes.find(item => item.id === snapshot.schedule.classId)!;
    const reviewer = recipient === "FACULTY" ? requestReviewer(user, assignedClass) : undefined;
    const record: DemoRequestRecord = {
        reference: `DEMO-${randomUUID().toUpperCase()}`,
        requester: { principalId: user.principalId, accountId: user.accountId, displayName: user.displayName, role: user.role }, snapshot, recipient,
        assignedClass,
        status: recipient === "DEAN" ? "Pending Dean Approval" : recipient === "FACULTY" ? "Pending Faculty Approval" : "Approved",
        createdAt: new Date().toISOString(), sample: false, decision: null,
        reviewerPrincipalId: reviewer?.principalId,
        reviewerAccountId: reviewer?.accountId,
        history: [{ at: new Date().toISOString(), by: user.displayName, action: "Request submitted" }],
    };
    assertResourceAvailability(record);
    requests.set(record.reference, record);
    return structuredClone(record);
}
export function visibleRequests(user: DemoUser) {
    const laboratory = staffLaboratory(user);
    return [...requests.values()].filter((record) => laboratory ? record.snapshot.laboratory === laboratory : user.role === "headlab" ? true : user.role === "dean" ? record.recipient === "DEAN" && record.snapshot.scheduleType === "OUT_OF_SCHEDULE" : record.requester.principalId === user.principalId || (user.role === "faculty" && record.recipient === "FACULTY" && record.reviewerPrincipalId === user.principalId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((record) => structuredClone(record));
}
export function decideRequest(user: DemoUser, reference: string, decision: "Approved" | "Rejected", remarks: string) {
    const record = requests.get(reference);
    const allowed = record && ((user.role === "dean" && record.recipient === "DEAN" && record.snapshot.scheduleType === "OUT_OF_SCHEDULE") || (user.role === "faculty" && record.recipient === "FACULTY" && record.reviewerPrincipalId === user.principalId));
    if (!allowed || !record)
        return { error: "Request not found.", status: 404 };
    if (!["Pending Dean Approval", "Pending Faculty Approval"].includes(record.status))
        return { error: "This request already has a decision. Refresh the queue.", status: 409 };
    if (remarks.length > 1000 || (decision === "Rejected" && !remarks.trim()))
        return { error: "Enter a rejection reason (up to 1,000 characters).", status: 400 };
    record.status = decision;
    record.decision = { by: user.displayName, at: new Date().toISOString(), remarks: remarks.trim() };
    record.history ??= [];
    record.history.push({ at: new Date().toISOString(), by: user.displayName, action: decision });
    return { record: structuredClone(record), status: 200 };
}
// All dates in this classroom prototype are evaluated against its March demo week.
export const PROTOTYPE_TODAY = "2026-03-07";
export function operationRequest(user: DemoUser, reference: string): DemoRequestRecord {
    const record = requests.get(reference), laboratory = staffLaboratory(user);
    if (!record || !(user.role === "headlab" || (laboratory && record.snapshot.laboratory === laboratory)))
        throw new Error("Reservation not found in your laboratory.");
    return record;
}
function assertResourceAvailability(record: DemoRequestRecord, exclude?: string) {
    const inventory = readInventorySummary(record.snapshot.laboratory);
    const schedule = record.snapshot.schedule;
    const byCatalog = new Map(inventory.filter(item => item.catalogId).map(item => [item.catalogId, item]));
    const byName = new Map(inventory.map(item => [item.name.trim().toLowerCase(), item]));
    const resolve = (requested: DemoRequestRecord["snapshot"]["items"][number]) => requested.catalogId ? byCatalog.get(requested.catalogId) : byName.get(requested.name.trim().toLowerCase());
    const overlapping = [...requests.values()].filter(other => other.reference !== exclude && other.snapshot.laboratory === record.snapshot.laboratory && !["Cancelled", "Rejected", "Completed", "Ongoing"].includes(other.status) && other.snapshot.schedule.date === schedule.date && rangesOverlap(timeToMinutes(schedule.startTime)!, timeToMinutes(schedule.endTime)!, timeToMinutes(other.snapshot.schedule.startTime)!, timeToMinutes(other.snapshot.schedule.endTime)!));
    const held = new Map<string, number>();
    for (const other of overlapping)
        for (const requested of other.snapshot.items) {
            const item = resolve(requested);
            if (item)
                held.set(item.id, (held.get(item.id) ?? 0) + requested.quantity);
        }
    const required = new Map<string, number>();
    for (const requested of record.snapshot.items) {
        const item = resolve(requested);
        // Unlisted Additional Items remain requests for staff review; known names share stock holds.
        if (!item && !requested.catalogId)
            continue;
        if (!item || item.condition !== "Usable" || item.kind !== requested.kind)
            throw new Error(`${requested.name}: choose a usable matching inventory item.`);
        const total = (required.get(item.id) ?? 0) + requested.quantity;
        required.set(item.id, total);
        if (total > item.stock - (held.get(item.id) ?? 0))
            throw new Error(`${requested.name}: insufficient available stock for this session.`);
    }
}
export function changeReservation(user: DemoUser, reference: string, input: unknown) {
    const record = requests.get(reference);
    if (!record || record.requester.principalId !== user.principalId)
        throw new Error("Reservation not found.");
    if (!["Approved", "Awaiting Reservation", "Pending Dean Approval", "Pending Faculty Approval"].includes(record.status) || record.snapshot.schedule.date < PROTOTYPE_TODAY)
        throw new Error("Only upcoming, unissued reservations can be changed.");
    const body = object(input);
    if (body.action === "cancel") {
        record.status = "Cancelled";
    }
    else if (body.action === "reschedule") {
        const scheduleBody = object(body.schedule);
        const schedule: ScheduleDraft = { classId: record.snapshot.schedule.classId, requestFor: "ONE_TIME", roomId: string(scheduleBody.roomId, 100), date: string(scheduleBody.date, 10), startTime: string(scheduleBody.startTime, 5), endTime: string(scheduleBody.endTime, 5) };
        if (schedule.date < PROTOTYPE_TODAY)
            throw new Error("Choose a date after the prototype's March 7 reference date.");
        const official = readOfficialBlocks();
        const classes = requestClasses(user, classesForOfficialBlocks(official));
        const error = scheduleDraftError(record.snapshot.laboratory, record.snapshot.scheduleType, schedule, roomBlocksForDate(schedule.roomId, schedule.date, official, reservationBlocks().filter(block => block.reference !== reference)), classes);
        if (error)
            throw new Error(error);
        const candidate = structuredClone(record);
        candidate.snapshot.schedule = schedule;
        candidate.assignedClass = classes.find(subject => subject.id === schedule.classId)!;
        if (candidate.recipient === "FACULTY") {
            const reviewer = requestReviewer(user, candidate.assignedClass);
            candidate.reviewerPrincipalId = reviewer.principalId;
            candidate.reviewerAccountId = reviewer.accountId;
            if ("students" in candidate.snapshot)
                candidate.snapshot.recipient.name = candidate.assignedClass.faculty;
        }
        assertResourceAvailability(candidate, reference);
        Object.assign(record, candidate);
        record.status = record.recipient === "FACULTY" ? "Pending Faculty Approval" : record.recipient === "DEAN" ? "Pending Dean Approval" : "Approved";
        record.decision = null;
    }
    else
        throw new Error("Choose Cancel or Reschedule.");
    record.history ??= [];
    record.history.push({ at: new Date().toISOString(), by: user.displayName, action: body.action === "cancel" ? "Reservation cancelled; room and resource holds released" : "Reservation rescheduled; approval reset where required" });
    return structuredClone(record);
}
function seedPrototypeRequests() {
    if ([...requests.values()].some(record => record.reference === "PROTOTYPE-FACULTY-REVIEW"))
        return;
    const example = [...requests.values()].find(record => record.snapshot.laboratory === "circuits")!;
    for (const [reference, status, date, startTime, endTime] of [
        ["PROTOTYPE-FACULTY-REVIEW", "Pending Faculty Approval", "2026-03-13", "17:20", "18:20"],
        ["PROTOTYPE-APPROVED", "Approved", "2026-03-14", "17:20", "18:20"],
        ["PROTOTYPE-RETURN-DEMO", "Approved", "2026-03-14", "18:20", "19:20"],
    ] as const) {
        const record = structuredClone(example);
        record.reference = reference;
        record.status = status;
        record.sample = true;
        record.requester = { principalId: "demo:classrep", accountId: "2024-1031816", displayName: "Class Representative Demo", role: "classrep" };
        record.snapshot.schedule = { ...record.snapshot.schedule, date, startTime, endTime };
        record.recipient = "FACULTY";
        record.reviewerPrincipalId = "demo:faculty";
        record.reviewerAccountId = "faculty@nu-fairview.edu.ph";
        record.decision = status === "Approved" ? { by: "Faculty Demo", at: new Date().toISOString(), remarks: "Approved sample for borrowing walkthrough." } : null;
        record.history = [{ at: new Date().toISOString(), by: "Prototype", action: "Seeded demonstration record" }];
        requests.set(reference, record);
    }
}
// Clearly marked examples are separate from real submissions in the demo.
if (!requests.size) {
    const schedule = { classId: "circuits-electronics", roomId: "circuits-301", requestFor: "ONE_TIME", date: "2026-03-13", startTime: "11:20", endTime: "12:20" };
    const sample = submitRequest({ principalId: "demo:classrep", role: "classrep", accountId: "2024-1031816", displayName: "Patricia Lim", initials: "PL", dashboardPath: "" }, { laboratory: "circuits", requestType: "GROUP", students: [{ name: "Patricia Lim", studentId: "2024-1031816" }, { name: "Miguel Santos", studentId: "2024-1031817" }], scheduleType: "OUT_OF_SCHEDULE", schedule, items: [{ rowId: 1, catalogId: "breadboard", kind: "Equipment", name: "Breadboard", quantity: 2 }, { rowId: 2, catalogId: "resistor-kit", kind: "Material", name: "Resistor Kit", quantity: 1 }], notes: "Additional time for our circuit experiment. Assigned Faculty is unavailable.", approver: "DEAN", facultyUnavailable: true });
    requests.get(sample.reference)!.sample = true;
    requests.get(sample.reference)!.requester = { ...sample.requester, principalId: "sample-classrep", accountId: "sample-classrep" };
    const faculty = submitRequest({ principalId: "demo:faculty", role: "faculty", accountId: "faculty@nu-fairview.edu.ph", displayName: "Dr. Maria Santos", initials: "MS", dashboardPath: "" }, { laboratory: "physics", activityType: "NON_LABORATORY_ACTIVITY", scheduleType: "OUT_OF_SCHEDULE", schedule: { ...schedule, classId: "physics-general", roomId: "physics-201", date: "2026-03-12", startTime: "16:40", endTime: "17:20" }, items: [{ rowId: 1, catalogId: "vernier-caliper", kind: "Equipment", name: "Vernier Caliper", quantity: 1 }, { rowId: 2, kind: "Material", name: "Demonstration worksheet", quantity: 10 }], notes: "Faculty demonstration for an outreach activity." });
    requests.get(faculty.reference)!.sample = true;
    requests.get(faculty.reference)!.requester = { ...faculty.requester, principalId: "sample-faculty", accountId: "sample-faculty" };
}
// Preserve requests across development reloads while keeping untouched sample
// records aligned with the current demonstration content.
for (const record of requests.values()) {
    if (!record.sample)
        continue;
    record.assignedClass ??= classesForOfficialBlocks(readOfficialBlocks()).find((item) => item.id === record.snapshot.schedule.classId);
    if (!record.snapshot.items.length)
        record.snapshot.items = record.snapshot.laboratory === "circuits"
            ? [{ rowId: 1, catalogId: "breadboard", kind: "Equipment", name: "Breadboard", quantity: 2 }, { rowId: 2, catalogId: "resistor-kit", kind: "Material", name: "Resistor Kit", quantity: 1 }]
            : [{ rowId: 1, catalogId: "vernier-caliper", kind: "Equipment", name: "Vernier Caliper", quantity: 1 }, { rowId: 2, kind: "Material", name: "Demonstration worksheet", quantity: 10 }];
    if (record.snapshot.laboratory === "circuits" && record.snapshot.schedule.startTime === "11:30") {
        record.snapshot.schedule.startTime = "11:20";
        record.snapshot.schedule.endTime = "12:20";
    }
    if (record.snapshot.laboratory === "physics" && record.snapshot.schedule.startTime === "08:00") {
        record.snapshot.schedule.startTime = "16:40";
        record.snapshot.schedule.endTime = "17:20";
    }
}
seedPrototypeRequests();
