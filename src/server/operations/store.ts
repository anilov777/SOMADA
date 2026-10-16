import "server-only";
import { randomUUID } from "node:crypto";
import type { DemoUser } from "@/features/demo-auth/types";
import { operationRequest, visibleRequests, PROTOTYPE_TODAY } from "@/server/requests/store";
import { adjustStock, readInventorySummary, staffLaboratory } from "@/server/inventory/store";
import { isNuStudentId } from "@/features/students/nu-student-id";
import { representativeSections } from "@/server/accounts/assignments";
import type { OperationsState, Slip, IssuedItem, Student } from "@/features/prototype/types";
declare global {
    var prototypeOperations: OperationsState | undefined;
}
const state = globalThis.prototypeOperations ??= { slips: [], clearances: [], disposals: [] };
const id = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8).toUpperCase()}`;
const now = () => new Date().toISOString();
function object(value: unknown): Record<string, unknown> { if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid record."); return value as Record<string, unknown>; }
function text(value: unknown, limit = 1000): string { if (typeof value !== "string" || !value.trim() || value.length > limit)
    throw new Error("Complete all required record details."); return value.trim(); }
function quantity(value: unknown): number { if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 9999)
    throw new Error("Quantities must be whole numbers from 0 to 9,999."); return value; }
function accessLab(user: DemoUser, laboratory: unknown): "physics" | "circuits" {
    if (laboratory !== "physics" && laboratory !== "circuits")
        throw new Error("Choose a laboratory.");
    if (user.role !== "headlab" && staffLaboratory(user) !== laboratory)
        throw new Error("You cannot manage this laboratory.");
    return laboratory;
}
function students(input: unknown): Student[] {
    if (!Array.isArray(input) || input.length < 1 || input.length > 100)
        throw new Error("Identify the actual borrowers before issuing items.");
    const result = input.map(value => { const row = object(value); const studentId = text(row.studentId, 12); if (!isNuStudentId(studentId))
        throw new Error("Enter valid NU Student IDs for borrowers."); return { name: text(row.name, 120), studentId }; });
    if (new Set(result.map(row => row.studentId)).size !== result.length)
        throw new Error("Borrower IDs must be unique.");
    return result;
}
export function operationsData(user: DemoUser) {
    const laboratory = staffLaboratory(user);
    const canSee = (row: {
        laboratory: string;
    }) => !laboratory || row.laboratory === laboratory;
    const requests = visibleRequests(user);
    const ownSections = representativeSections(user);
    return {
        role: user.role, today: PROTOTYPE_TODAY,
        inventory: ["headlab", "physics-staff", "circuits-staff"].includes(user.role) ? readInventorySummary(laboratory ?? undefined) : [],
        requests,
        usage: requests.filter(record => record.status === "Completed").map(record => {
            const slip = state.slips.find(row => row.reservation === record.reference && row.status === "Completed");
            return { reservation: record.reference, laboratory: record.snapshot.laboratory, section: record.assignedClass?.section ?? "Unassigned", requester: record.requester.displayName, completedAt: record.completedAt ?? slip?.returnedAt ?? record.history?.at(-1)?.at ?? record.createdAt, slipId: slip?.id ?? null, itemCount: slip?.items.length ?? 0, participantCount: slip ? slip.students.length : "students" in record.snapshot ? record.snapshot.students.length : null };
        }),
        slips: structuredClone(state.slips.filter(row => canSee(row) && (["headlab", "physics-staff", "circuits-staff"].includes(user.role) || row.requesterPrincipalId === user.principalId))),
        clearances: structuredClone(state.clearances.filter(row => user.role === "headlab" || (user.role === "classrep" && ownSections.has(row.section)))),
        disposals: ["headlab", "physics-staff", "circuits-staff"].includes(user.role) ? structuredClone(state.disposals.filter(canSee)) : [],
    };
}
export function mutateOperation(user: DemoUser, input: unknown) {
    const body = object(input);
    if (body.action === "complete-session") {
        const record = operationRequest(user, text(body.reference, 100));
        if (record.status !== "Approved" || record.snapshot.items.length || state.slips.some(slip => slip.reservation === record.reference))
            throw new Error("Only an approved room-only reservation without issued items can be completed here.");
        record.status = "Completed";
        record.completedAt = now();
        record.history ??= [];
        record.history.push({ at: record.completedAt, by: user.displayName, action: "Room-only session completed; laboratory usage recorded" });
        return "Session completed and added to the laboratory usage log. No borrowing slip was created.";
    }
    if (body.action === "issue") {
        const record = operationRequest(user, text(body.reference, 100));
        if (record.status !== "Approved" || state.slips.some(slip => slip.reservation === record.reference))
            throw new Error("Only an approved, unissued reservation can be released.");
        const inventory = readInventorySummary(record.snapshot.laboratory);
        if (!Array.isArray(body.items) || body.items.length > 100)
            throw new Error("Check the issued items.");
        const items: IssuedItem[] = body.items.map(value => {
            const row = object(value), item = inventory.find(item => item.id === row.inventoryId);
            const issued = quantity(row.issued);
            if (!item || item.condition !== "Usable" || issued < 1 || issued > item.stock)
                throw new Error("Choose usable items with sufficient stock.");
            const requested = record.snapshot.items.find(row => row.catalogId ? row.catalogId === item.catalogId : row.name.toLowerCase() === item.name.toLowerCase());
            if (!requested || issued > requested.quantity)
                throw new Error(`${item.name}: issued quantity must not exceed the approved request.`);
            return { inventoryId: item.id, name: item.name, kind: item.kind, unit: item.unit, issued, returned: 0, broken: 0, lost: 0, consumed: 0 };
        });
        if (new Set(items.map(item => item.inventoryId)).size !== items.length)
            throw new Error("Use a single row for each issued item.");
        if (!items.length)
            throw new Error("Record at least one issued item.");
        const participants = "students" in record.snapshot ? students(record.snapshot.students) : students(body.students);
        const slip: Slip = { id: id("BS"), reservation: record.reference, laboratory: record.snapshot.laboratory, section: record.assignedClass?.section ?? "Unassigned", requesterId: record.requester.accountId, requesterPrincipalId: record.requester.principalId, requester: record.requester.displayName, students: participants, issuedAt: now(), returnedAt: null, status: "Ongoing", items };
        for (const item of items)
            adjustStock(item.inventoryId, -item.issued);
        state.slips.unshift(slip);
        record.status = "Ongoing";
        record.history ??= [];
        record.history.push({ at: now(), by: user.displayName, action: `Items issued on ${slip.id}` });
        return "Borrowing slip created. Reservation is ongoing.";
    }
    if (body.action === "return") {
        const slip = state.slips.find(slip => slip.id === body.id);
        if (!slip)
            throw new Error("Borrowing slip not found.");
        accessLab(user, slip.laboratory);
        if (slip.status !== "Ongoing")
            throw new Error("This borrowing slip is already completed.");
        if (!Array.isArray(body.items) || body.items.length !== slip.items.length)
            throw new Error("Account for every issued item.");
        const outcomes = slip.items.map(item => {
            const row = object((body.items as unknown[]).find(value => object(value).inventoryId === item.inventoryId));
            const returned = quantity(row.returned), broken = quantity(row.broken), lost = quantity(row.lost), consumed = quantity(row.consumed);
            if (returned + broken + lost + consumed !== item.issued)
                throw new Error(`${item.name}: returned + broken + lost + consumed must equal ${item.issued} issued.`);
            if (item.kind === "Equipment" && consumed)
                throw new Error("Reusable equipment cannot be marked consumed.");
            return { ...item, returned, broken, lost, consumed };
        });
        // Validate the entire transaction before updating any stock or outcomes.
        const inventory = readInventorySummary(slip.laboratory);
        if (outcomes.some(item => !inventory.some(row => row.id === item.inventoryId)))
            throw new Error("An issued inventory item is missing.");
        for (const item of outcomes)
            adjustStock(item.inventoryId, item.returned);
        slip.items = outcomes;
        slip.status = "Completed";
        slip.returnedAt = now();
        const record = operationRequest(user, slip.reservation);
        record.status = "Completed";
        record.completedAt = slip.returnedAt;
        record.history ??= [];
        record.history.push({ at: now(), by: user.displayName, action: "Return completed; laboratory usage recorded" });
        return "Return saved. Stock, item outcomes, and usage log updated.";
    }
    if (body.action === "clearance") {
        if (user.role !== "headlab")
            throw new Error("Only Head Laboratory can create clearance.");
        const slip = state.slips.find(row => row.id === body.slipId && row.status === "Completed");
        const item = slip?.items.find(row => row.inventoryId === body.inventoryId);
        if (!slip || !item || !["Broken", "Lost"].includes(body.reason as string))
            throw new Error("Choose a recorded broken or lost item.");
        const reason = body.reason as "Broken" | "Lost";
        const count = reason === "Broken" ? item.broken : item.lost;
        const student = slip.students.find(row => row.studentId === body.studentId);
        if (!count || !student)
            throw new Error("Select an accountable borrower from the borrowing slip.");
        if (state.clearances.some(row => row.slipId === slip.id && row.item === item.name && row.reason === reason))
            throw new Error("This item outcome already has a clearance record.");
        state.clearances.unshift({ id: id("CLR"), slipId: slip.id, reservation: slip.reservation, laboratory: slip.laboratory, section: slip.section, student, item: item.name, quantity: count, reason, status: "Open", notes: typeof body.notes === "string" ? body.notes.slice(0, 1000) : "", createdAt: now(), settledAt: null });
        return "Student clearance created and visible to the assigned Class Representative.";
    }
    if (body.action === "settle") {
        if (user.role !== "headlab")
            throw new Error("Only Head Laboratory can settle clearance.");
        const row = state.clearances.find(row => row.id === body.id);
        if (!row || row.status !== "Open")
            throw new Error("Open clearance record not found.");
        if (body.status !== "Cleared" && body.status !== "Replaced")
            throw new Error("Select Cleared or Replaced.");
        row.notes = text(body.notes);
        row.status = body.status;
        row.settledAt = now();
        return "Clearance settlement saved.";
    }
    if (body.action === "disposal") {
        if (body.confirmedUnrepairable !== true)
            throw new Error("Confirm that the items are physically present and cannot be repaired.");
        const laboratory = accessLab(user, body.laboratory);
        const item = readInventorySummary(laboratory).find(item => item.id === body.inventoryId);
        const count = quantity(body.quantity);
        if (!item || count < 1 || typeof body.hazardous !== "boolean")
            throw new Error("Choose an item, positive quantity, and waste classification.");
        const sourceSlip = body.slipId ? state.slips.find(slip => slip.id === body.slipId && slip.laboratory === laboratory && slip.status === "Completed") : null;
        if (body.slipId && !sourceSlip)
            throw new Error("Completed borrowing record not found.");
        if (sourceSlip) {
            const broken = sourceSlip.items.find(row => row.inventoryId === item.id)?.broken ?? 0;
            const withdrawn = state.disposals.filter(row => row.slipId === sourceSlip.id && row.inventoryId === item.id).reduce((sum, row) => sum + row.quantity, 0);
            if (count > broken - withdrawn)
                throw new Error("Disposal exceeds physically present broken stock. Lost items cannot be disposed.");
        }
        else if (count > item.stock)
            throw new Error("Disposal quantity exceeds available stock.");
        const reason = text(body.reason);
        if (!sourceSlip)
            adjustStock(item.id, -count);
        state.disposals.unshift({ id: id("DSP"), laboratory, inventoryId: item.id, item: item.name, quantity: count, slipId: sourceSlip?.id ?? null, reason, hazardous: body.hazardous, at: now(), by: user.displayName });
        return "Disposal recorded. Hazardous items are flagged for separate collection.";
    }
    throw new Error("Unknown laboratory action.");
}
// An ongoing slip makes the return screen immediately reviewable in a fresh demo.
if (!state.slips.some(slip => slip.reservation === "PROTOTYPE-RETURN-DEMO")) {
    const user: DemoUser = { principalId: "demo:headlab", accountId: "headlab@nu-fairview.edu.ph", role: "headlab", displayName: "Head Laboratory Demo", initials: "HL", dashboardPath: "/dashboard/head-laboratory" };
    const record = operationRequest(user, "PROTOTYPE-RETURN-DEMO");
    mutateOperation(user, { action: "issue", reference: record.reference, items: record.snapshot.items.map(requested => ({ inventoryId: readInventorySummary(record.snapshot.laboratory).find(item => item.catalogId === requested.catalogId)!.id, issued: requested.quantity })) });
}
