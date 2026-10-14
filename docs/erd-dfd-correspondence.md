# ERD and DFD data-store correspondence

Updated October 15, 2026 for the [simplified proposed ERD](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D): **18 tables, 150 fields and 36 relationships**. See [simplification details](erd-simplification.md).

A DFD store is a logical collection; it can map to a table, several detail tables or a view. Table and store counts need not match.

| Supplied DFD store | Simplified ERD representation |
| --- | --- |
| D1 User Accounts | `user_accounts`, with role-specific fields; optional representative identity from `students` |
| D2 Reservation & Approval Records | `reservations`, `reservation_items`, `reservation_students`, `reservation_history`, `approvals` |
| D3 Laboratory Schedule | `laboratory_schedule`, `class_assignments`, `rooms`, `term` |
| D4 Equipment Inventory | `inventory`, with laboratory/category values |
| D5 Borrowing Slip Records | `borrowing_slip_records`, `borrowing_equipment`, `borrowing_student` |
| D6 Clearance Records | `clearance_records` linked to actual borrowed item/student |
| D8 Knowledge Base | Excluded: Sprint 4 |
| D9 Chat Interaction History | Excluded: Sprint 4 |
| D10 Disposal Records | `disposal_records` |
| D11 Laboratory Usage Logs | Read-only view of completed slips, issued items, reservations, rooms, classes and terms |
| No D7 store appears | `daily_task_records` remains in Sprint 1-3 scope |

The 18 tables include the shared student, room, class and term records. Role, department, section, laboratory and category are fields; subject details belong to classes. Item/student detail rows preserve multiple items/people per transaction, and requests remain distinct from actual issue/return records.

## Remaining DFD alignment

The DFDs still combine Reservations and Approvals under D2. Separate ERD tables remain compatible with that logical collection; no D12 was introduced. Daily Tasks remain in backlog item 15, but the supplied DFDs have no D7 or Daily Task flows. They would need that store and its process flows in a complete Sprint 1-3 revision.

D8/D9 and chatbot flows remain on other diagram pages, which retain their prior wider system scope. This ERD-only revision preserves those pages. A strictly Sprint 1-3 DFD would remove those processes/stores/flows consistently in a separate revision. D11 remains a logical completed-usage collection, derived through a view in the simplified model.

## Transfer and validation

The original 31-table page was copied on October 14 from the [source file](https://drive.google.com/file/d/1gZt00Fr8-utGbHrIezh5zgu6ogWSw7Zj/view?usp=drivesdk) into the existing diagrams as tab 42. Its downloaded transfer matched SHA-256 `fea9b0acf94a209c41f7974750d992165ceda38c8aa59763729c3f99728256e0`.

The October 15 simplification replaces only that tab, retaining its name, ID and position. The other 41 pages match the original raw XML byte for byte. Validation covers native editable rows, IDs, parent/PK-FK references, label fit, spacing and locally routed orthogonal connectors. Official draw.io Desktop renders were visually reviewed. Snapshots, tools and validation evidence remain in ignored `artifacts/erd-simplification-20261015/`.

This is a proposed relational design. The prototype's in-memory stores, paper, other diagram pages and earlier source file are unchanged.
