# Simplified proposed ERD — Sprints 1-3

Updated October 15, 2026 in the existing [MAIN - ERD - Proposed Database](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D) tab. The current model has **18 tables, 146 editable typed fields and 36 relationships**. Field labels show SQL data types rather than example values. Only **PK** and **FK** key labels are displayed.

## Data types

| Fields | Type displayed |
| --- | --- |
| Primary keys and foreign keys | `(INT)` |
| Quantities, stock, version, term number and weekday | `(INT)` |
| Names, account identifiers, student numbers, roles, departments, sections, categories, statuses and other short text | `(VARCHAR)` |
| Descriptions, notes, remarks, history details, image content | `(TEXT)` |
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

The eight in-scope numbered stores correspond to the main tables in the mapping above. Visible diagram headers contain table names only. Reservations and Approvals deliberately remain separate. D7 is retired; the remaining store numbers are retained. D8 Knowledge Base and D9 Chat Interaction History remain excluded as Sprint 4.

## Consolidation retained

Role and department belong to accounts. Section is text on students/classes, and the slip retains its section snapshot. Laboratory is a field on accounts, rooms, classes and inventory. Category is text on inventory; subject code/name are fields on classes. Faculty, staff and representative profiles share the account table with role-specific optional fields.

Terms retain their identity and start/end dates. Classes remain distinct from timetable blocks because one class may have several blocks and is referenced by representatives/reservations. Students remain independent of login accounts. Detail rows allow multiple items/students without repeated columns or lists in a single field.

## Usage log restored to match D11

`laboratory_usage_logs` contains only `usage_id (INT)` as PK, `borrowing_slip_id (INT)` as FK, and `completed_at (DATETIME)`. Each completed slip has at most one usage log, created on completion. Its relationship is one slip to zero-or-one log; repeated returns cannot create a second log.

The existing slip/reservation/room/class/term relationships supply date, booked time, laboratory, room, subject and term. Existing `borrowing_equipment` rows supply issued/returned/broken/lost/consumed quantities and item snapshots. No separate `laboratory_usage_items` table duplicates those rows. Count logs before joining item rows to avoid inflating session totals.

## Record rules

- Faculty uses department/laboratory, staff uses laboratory, and representatives use student/class links. References must have the appropriate role, and representative student/class sections must agree.
- Reservations derive term through class. A linked schedule must match class, room and term; room/class laboratories must agree. Historical classes and terms remain available.
- Requested participants are identified per reservation/student pair. Actual borrowers may differ and are identified per slip/student pair, with issue-time name/number snapshots.
- Approvals refer to the assigned reviewer and reservation version. Rescheduling increments the version and invalidates prior approval for the new version. On-schedule faculty laboratory activity retains automatic approval; other requests retain faculty/dean routing.
- One slip belongs to one reservation. Issued rows must match that reservation's requested items and inventory. At completion, issued equals returned plus broken plus lost plus consumed; equipment cannot be consumed.
- Clearance links an item and student from the same completed slip, within its remaining broken/lost quantity. Derive the slip through those links and enforce agreement.
- Disposal's optional broken-return item must match its inventory reference. Physical/broken stock cannot be disposed twice; lost stock is not disposable.

## Layout and notation

The ERD uses table names without data-store subtitles, 22-point headers, 18-point fields and a black border on every row. Each table is ordered PK, then all FKs, then ordinary fields. These remain native editable table and row shapes.

The connector traceability revision moves the account table nearer its referencing records and spreads shorter connections around related tables. All 36 native relationships have matching R01-R36 badges at both ends. Hovering over either badge identifies the exact source PK and destination FK. Colors match the destination table's heading; the relationship IDs provide an explicit match independent of color. See the [relationship reference](erd-relationships.md).

The latest source's 194 connector crossings are reduced to 66, and total connector length falls from 61,719 to 45,357 pixels (26.5% shorter). Routes have no shared segments, keep parallel lines at least 10 pixels apart and preserve clear marker/badge areas. Crow's-foot markers remain size 18, and same-side key attachment points are at least 24 pixels apart. Code badges are native edge children that move with their connector endpoints; they are not database fields.

## Verification and scope

The prior [feature removal](feature-removal.md) leaves 18 tables, 146 typed fields and 36 relationships in both diagram files. This connector update starts from the latest original file after the approved DFD wording changes and modifies only its proposed ERD tab. Its page ID, name, position and the other 42 raw page blocks are preserved, including the newly added swimlane page. Daily Tasks and previously removed notes remain absent.

Validation preserves every remaining field label/type, PK/FK reference and relationship cardinality. It checks row borders/order, font sizes, fitting labels, table spacing, all 72 matching badges and their source/destination tooltips, marker clearance, no badge overlaps and no shared connector segments. Actual draw.io SVG rendering verifies all 206 rendered connector segments and every badge's position and color. Full-page and close-up render review confirms that the account and clearance links can be identified directly by matching IDs.

Sources, layout/router tools, label metadata, comparisons and renders remain in ignored `artifacts/erd-traceability-20261015/`. Repository changes document this revision. Application behavior, papers and other diagram pages are outside this connector-only update.

The uploaded original was downloaded again and matched the validated local file byte for byte (SHA-256 `2e49f6cce4f0d831405f7a0a8a160437a082d1ad0bacaf5d9a6b51a09dbbfa7c`).
