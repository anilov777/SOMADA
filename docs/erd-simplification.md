# Simplified proposed ERD — Sprints 1-3

Updated October 15, 2026 in the existing [MAIN - ERD - Proposed Database](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D) tab. The current model has **19 tables, 153 editable typed fields and 37 relationships**. Field labels show SQL data types rather than example values. Only **PK** and **FK** key labels are displayed.

## Data types

| Fields | Type displayed |
| --- | --- |
| Primary keys and foreign keys | `(INT)` |
| Quantities, stock, version, term number and weekday | `(INT)` |
| Names, account identifiers, student numbers, roles, departments, sections, categories, statuses and other short text | `(VARCHAR)` |
| Descriptions, notes, remarks, history details, image content and task activity | `(TEXT)` |
| Calendar dates and schedule validity boundaries | `(DATE)` |
| Start/end clock times | `(TIME)` |
| Creation, update, issue, return, decision, settlement and completion timestamps | `(DATETIME)` |
| Faculty unavailable flag | `(BOOLEAN)` |

Every foreign key uses the same type as its referenced primary key. Parenthesized types are conceptual ERD annotations; the diagram does not introduce a database migration. Optionality is retained in the design metadata and record rules, without appending extra labels to the field rows.

## Main tables and data stores

| DFD data store | Matching main table | Supporting tables |
| --- | --- | --- |
| D1 User Accounts | `user_accounts` | `students` provides a representative's student identity |
| D2 Reservation & Approval Records | `reservations` | `reservation_items`, `reservation_students`, `reservation_history` |
| Approvals, kept separate from Reservations | `approvals` | Links to `reservations`; no new DFD store number is invented |
| D3 Laboratory Schedule | `laboratory_schedule` | `rooms`, `class_assignments`, `term` |
| D4 Equipment Inventory | `inventory` | Laboratory/category are fields |
| D5 Borrowing Slip Records | `borrowing_slip_records` | `borrowing_equipment`, `borrowing_student` |
| D6 Clearance Records | `clearance_records` | References actual borrowed item/student |
| D10 Disposal Records | `disposal_records` | References inventory and an optional broken-return item |
| D11 Laboratory Usage Logs | `laboratory_usage_logs` | References one completed borrowing slip and reuses its existing item rows |

The eight in-scope numbered stores correspond to the main tables in the mapping above. Visible diagram headers contain table names only. Reservations and Approvals deliberately remain separate. `daily_task_records` remains an additional Sprint 1-3 table; the supplied DFDs have no D7/Daily Tasks store, so the ERD does not invent a D7 label. D8 Knowledge Base and D9 Chat Interaction History remain excluded as Sprint 4.

## Consolidation retained

Role and department belong to accounts. Section is text on students/classes, and the slip retains its section snapshot. Laboratory is a field on accounts, rooms, classes, inventory and tasks. Category is text on inventory; subject code/name are fields on classes. Faculty, staff and representative profiles share the account table with role-specific optional fields.

Terms retain their identity and start/end dates. Classes remain distinct from timetable blocks because one class may have several blocks and is referenced by representatives/reservations. Students remain independent of login accounts. Detail rows allow multiple items/students without repeated columns or lists in a single field.

## Usage log restored to match D11

`laboratory_usage_logs` contains only `usage_id (INT)` as PK, `borrowing_slip_id (INT)` as FK, and `completed_at (DATETIME)`. Each completed slip has at most one usage log, created on completion. Its relationship is one slip to zero-or-one log; repeated returns cannot create a second log.

The existing slip/reservation/room/class/term relationships supply date, booked time, laboratory, room, subject and term. Existing `borrowing_equipment` rows supply issued/returned/broken/lost/consumed quantities and item snapshots. No separate `laboratory_usage_items` table duplicates those rows. Count logs before joining item rows to avoid inflating session totals. Daily tasks remain separate from completed usage.

## Record rules

- Faculty uses department/laboratory, staff uses laboratory, and representatives use student/class links. References must have the appropriate role, and representative student/class sections must agree.
- Reservations derive term through class. A linked schedule must match class, room and term; room/class laboratories must agree. Historical classes and terms remain available.
- Requested participants are identified per reservation/student pair. Actual borrowers may differ and are identified per slip/student pair, with issue-time name/number snapshots.
- Approvals refer to the assigned reviewer and reservation version. Rescheduling increments the version and invalidates prior approval for the new version. On-schedule faculty laboratory activity retains automatic approval; other requests retain faculty/dean routing.
- One slip belongs to one reservation. Issued rows must match that reservation's requested items and inventory. At completion, issued equals returned plus broken plus lost plus consumed; equipment cannot be consumed.
- Clearance links an item and student from the same completed slip, within its remaining broken/lost quantity. Derive the slip through those links and enforce agreement.
- Disposal's optional broken-return item must match its inventory reference. Physical/broken stock cannot be disposed twice; lost stock is not disposable.

## Layout and notation

The October 15 readability revision removes all D1/D2/etc. data-store subtitles from the diagram headers; the mapping remains documented here. Each table shows only its table name. Native headers use 22-point Arial, and all fields use 18-point Arial with a black border on every row. Rows follow PK, then all FKs, then ordinary attributes, preserving their labels, types and relationships.

Tables are stacked with 74-pixel gaps, reduced from an average of 218.8 pixels in the previous layout (66.2% less). Busy primary keys have separate attachment points distributed along their row, with at least 24 pixels between markers on the same side. All 37 relationships retain their original endpoints and cardinalities. Crow's-foot symbols are enlarged to size 18 and given 70 pixels of protected connector length. Routes have no shared segments, keep parallel lines at least 10 pixels apart, and use small gaps at crossings away from the markers.

## Verification and scope

The same 42 page IDs, names and order are retained; the other 41 pages match the latest downloaded source byte for byte. The 19 tables, 153 field labels/data types, 37 logical relationships and all cardinalities remain unchanged. Notes previously removed by the user remain absent. The layout and row order are revised for readability.

Validation checks every bordered field, PK/FK order, font size, fitting label, table separation, distinct endpoint marker, protected marker area and non-overlapping connector segment. The actual draw.io SVG was also checked: all 382 rendered connector segments follow the intended routes without reversing at crossing gaps. Official draw.io Desktop rendering was visually reviewed at full-page and close-up scales, including the account key's 11 connections and the clearance FK rows.

Sources, layout/router tools, rendered previews and validation evidence remain in ignored `artifacts/erd-readability-20261015/`. Only the linked ERD tab and repository documentation are updated. Application behavior, the paper and other diagram pages retain their contents. See [DFD correspondence](erd-dfd-correspondence.md) for remaining scope differences.

The uploaded file was downloaded again and matched the validated local file byte for byte (SHA-256 `33b20da7a6c5ce672133b4d455d85ef7d2ef3bd6c19388823872241269dcf0b4`).
