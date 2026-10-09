import type { InventoryItem } from "@/features/staff/types";
import type { DemoRequestRecord } from "@/features/demo-requests/types";
import type { StaffLaboratory } from "@/features/staff/config";
export type Student = { name: string; studentId: string };
export type IssuedItem = { inventoryId: string; name: string; kind: "Equipment" | "Material"; unit: string; issued: number; returned: number; broken: number; lost: number; consumed: number };
export type Slip = { id: string; reservation: string; laboratory: StaffLaboratory; section: string; requesterId: string; requesterPrincipalId: string; requester: string; students: Student[]; issuedAt: string; returnedAt: string | null; status: "Ongoing" | "Completed"; items: IssuedItem[] };
export type Clearance = { id: string; slipId: string; reservation: string; laboratory: StaffLaboratory; section: string; student: Student; item: string; quantity: number; reason: "Broken" | "Lost"; status: "Open" | "Cleared" | "Replaced"; notes: string; createdAt: string; settledAt: string | null };
export type Disposal = { id: string; laboratory: StaffLaboratory; item: string; inventoryId: string; slipId: string | null; quantity: number; reason: string; hazardous: boolean; at: string; by: string };
export type Task = { id: string; laboratory: StaffLaboratory; activity: string; date: string; status: "Pending" | "Completed"; by: string };
export type OperationsState = { slips: Slip[]; clearances: Clearance[]; disposals: Disposal[]; tasks: Task[] };
export type OperationsData = OperationsState & { inventory: InventoryItem[]; requests: DemoRequestRecord[]; today: string; role: string };

export type OperationEditorState = { mode: "issue"; record: DemoRequestRecord } | { mode: "return"; slip: Slip } | { mode: "clearance" } | { mode: "settle"; clearance: Clearance } | { mode: "disposal" } | { mode: "task" };
export type OperationInput =
  | { action: "issue"; reference: string; items: { inventoryId: string; issued: number }[]; students: Student[] }
  | { action: "return"; id: string; items: IssuedItem[] }
  | { action: "clearance"; slipId: string; inventoryId: string; reason: "Broken" | "Lost"; studentId: string; notes: string }
  | { action: "settle"; id: string; status: "Cleared" | "Replaced"; notes: string }
  | { action: "disposal"; laboratory: StaffLaboratory; inventoryId: string; slipId?: string; quantity: number; reason: string; hazardous: boolean; confirmedUnrepairable: boolean }
  | { action: "task"; laboratory: StaffLaboratory; activity: string; date: string }
  | { action: "task-status"; id: string; status: "Pending" | "Completed" };
