# Simplified proposed ERD — Sprints 1-3

Revised October 15, 2026 in the existing [MAIN - ERD - Proposed Database](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D) tab. The model now has **18 tables, 150 editable fields and 36 relationships**, reduced from 31, 200 and 60. Values and illustrative examples appear directly under the relevant field names.

## Consolidation

| Previous tables | Replacement |
| --- | --- |
| `user_role`, `department` | Role and optional department fields on `user_accounts` |
| `section` | Section text on students/classes, with a section snapshot on the slip |
| `laboratory_type` | Physics/Circuits values on accounts, rooms, classes, inventory and tasks |
| `item_categories` | Editable category text on inventory |
| `subjects` | Subject code/name on class assignments |
| `faculty`, `laboratory_staff`, `class_representative` | One account table with role-specific optional department, laboratory, unique student link and class link |
| `laboratory_usage_logs`, `laboratory_usage_items` | Read-only completed-usage view over existing slips, items, reservations, rooms, classes and terms |
| `approved_laboratory_information`, `chat_history` | Removed: planned Sprint 4 |

No forecast or end-term-report tables are included; the previous model had no standalone tables for them. Terms retain academic-year identity and start/end dates. Classes remain separate from timetable blocks because a class can have multiple blocks and is referenced by representatives and reservations. Students remain independent of logins.

## Retained tables

| Function | Tables |
| --- | --- |
| Accounts and students | `user_accounts`, `students` |
| Classes and scheduling | `term`, `rooms`, `class_assignments`, `laboratory_schedule` |
| Inventory | `inventory` |
| Reservations and review | `reservations`, `reservation_items`, `reservation_students`, `approvals`, `reservation_history` |
| Issue and return | `borrowing_slip_records`, `borrowing_equipment`, `borrowing_student` |
| Follow-up work | `clearance_records`, `disposal_records`, `daily_task_records` |

Items and students remain separate rows so one transaction can hold several of each. Requested items/participants remain distinct from actual issued items/borrowers. Approvals and history keep their own reviewers, versions and timestamps.

## Values shown

| Fields | Values/examples |
| --- | --- |
| Role | `headlab`, `faculty`, `classrep`, `dean`, `physics-staff`, `circuits-staff` |
| Account/schedule status | Active, Inactive |
| Department | Electrical Engineering, Electronics Engineering, Information Technology, Computer Science |
| Laboratory | Physics, Circuits |
| Academic year/term | Example 2026-2027; 1, 2, 3 |
| Section/subject | Examples CPE13A, CPE22A, ENPHYS1L, Physics 1 |
| Category/unit | Examples Measurement Tools, pcs; editable text |
| Item type/condition | Equipment, Material; Usable, Maintenance |
| Schedule block/weekday | Laboratory, Lecture, Blocked; Monday-Saturday |
| Request type | Faculty, Group, Student Only |
| Activity/schedule type | Laboratory Activity, Non-Laboratory Activity; On-Schedule, Out-of-Schedule |
| Reservation status | Pending Faculty Approval, Pending Dean Approval, Awaiting Reservation, Approved, Rejected, Cancelled, Ongoing, Completed |
| Faculty unavailable | true, false |
| Decision/history action | Approved, Rejected; Created, Rescheduled, Cancelled |
| Slip status | Ongoing, Completed |
| Clearance reason/status | Broken, Lost; Open, Cleared, Replaced |
| Waste/task | Hazardous, Non-Hazardous; Pending, Completed |

Examples do not constrain editable text. Labels describe the proposed database domains without changing the application's stored strings. Blocked/Inactive schedule cases are proposed fields; the prototype currently manages active laboratory timetable blocks.

## Relational rules

- Faculty uses department/laboratory, staff uses laboratory, and representatives use student/class links. Other roles leave those fields blank. Enforce appropriate roles for faculty/reviewer references and a matching student section for representatives.
- The reservation's redundant `term_id` is removed; derive term through its class. Linked schedules must match class, room and term, and room/class laboratories must agree. Historical classes and terms remain available to completed records.
- Reservation participants are unique per reservation/student pair. Their duplicate name/number snapshots are removed; student identity remains linked. Actual borrower name/number snapshots remain on the slip's borrower rows.
- The optional `borrowing_student.participant_id` is removed. Actual borrowers may differ from requested participants and are unique per slip/student pair.
- Approvals belong to the assigned reviewer and reservation version. Rescheduling increments the version and invalidates prior approval for the new version. On-schedule faculty laboratory activity is auto-approved; other requests retain faculty/dean routing.
- A slip is unique to its reservation. Issued rows must match that reservation's requested items and inventory. At completion, issued equals returned plus broken plus lost plus consumed. Equipment cannot be consumed.
- Clearance links the actual item and student from the same completed slip, within its remaining broken/lost quantity. Its redundant `borrowing_slip_id` is removed and derived through those links; enforce matching slips.
- Disposal retains inventory and an optional broken-return item link, which must identify the same inventory item. Physical/broken stock cannot be disposed twice; lost stock is not disposable.

## Derived usage

The session view returns one row per Completed slip, linked to reservation date/time, room, class, subject and term. Issue/return timestamps and requester/section snapshots remain on the slip. An item view returns its issued item rows and their quantities and issue-time names/types/units. Count sessions before joining items to prevent multiple items inflating session totals. Quantity used means issued quantity for a completed slip; consumed quantity remains separate. Repeated returns cannot create another usage record.

Current available stock comes from inventory. Historical available-stock snapshots and separate immutable usage snapshots are outside this simpler Sprint 1-3 design. Daily tasks remain independent records.

## Verification and scope

The same 42 page IDs, names and order are retained. The other 41 pages match their original raw XML byte for byte. Validation confirms 18 native table containers, 150 editable rows, 36 valid PK-FK connectors, unique IDs, fitting labels, no table overlaps and orthogonal routes avoiding table interiors. Official draw.io Desktop renders were reviewed at full-page and detail scales. The uploaded file was downloaded again and matched the validated local file byte for byte (SHA-256 `47902f722ad244d3d51802f7fd5436a085f908aad114ccf5108c91c5b60d9819`). Sources, generator/router, validation output and previews remain in ignored `artifacts/erd-simplification-20261015/`.

Only the linked file's proposed ERD tab and repository documentation are updated. The earlier source file, other diagrams, paper and application behavior retain their contents. This proposes a database; it does not migrate the prototype's in-memory stores. See [DFD correspondence](erd-dfd-correspondence.md) for wider-scope DFD labels.
