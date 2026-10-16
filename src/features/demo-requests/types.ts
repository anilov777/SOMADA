import type { DemoRequestSnapshot } from "@/features/lab-dashboard/request-review";
import type { FacultyDemoSnapshot } from "@/features/lab-dashboard/faculty-request-model";
import type { AssignedClass } from "@/features/lab-dashboard/room-availability";

export type RequestStatus = "Pending Dean Approval" | "Pending Faculty Approval" | "Awaiting Reservation" | "Approved" | "Rejected" | "Cancelled" | "Ongoing" | "Completed";
export type DemoRequestRecord = {
  reference: string;
  requester: { principalId: string; accountId: string; displayName: string; role: "classrep" | "faculty" };
  snapshot: DemoRequestSnapshot | FacultyDemoSnapshot;
  assignedClass?: AssignedClass;
  recipient: "DEAN" | "FACULTY" | null;
  status: RequestStatus;
  createdAt: string;
  completedAt?: string;
  sample: boolean;
  decision: { by: string; at: string; remarks: string } | null;
  reviewerAccountId?: string;
  reviewerPrincipalId?: string;
  history?: { at: string; by: string; action: string }[];
};
