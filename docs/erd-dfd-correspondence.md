# ERD and DFD data-store correspondence

Checked October 14, 2026 against the user's [existing diagrams](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view?usp=drivesdk) and the proposed ERD in the [source draw.io file](https://drive.google.com/file/d/1gZt00Fr8-utGbHrIezh5zgu6ogWSw7Zj/view?usp=drivesdk).

## Editable ERD transfer

Copied `MAIN - ERD - Proposed Database` into the existing diagrams as tab 42, retaining page ID `somada-erd-proposed-20261013`. The original 41 tabs retain their names, IDs, order and complete page content. The added page is identical to the source page, including all 31 native tables, 200 editable field rows, 60 direct PK-FK relationships, layout and explanatory notes. The source file is unchanged.

The transferred page was rendered with draw.io and visually reviewed. Checks verified unique page and cell IDs, valid parent and relationship references, editable tables and rows, and relationship endpoints attached to the original fields. The uploaded destination was downloaded again and matched the validated local file byte for byte (SHA-256 `fea9b0acf94a209c41f7974750d992165ceda38c8aa59763729c3f99728256e0`). Snapshots, the transfer script, validation results and the rendered preview remain in ignored `artifacts/erd-transfer-20261014/`.

## Data-store mapping

The ERD represents the subject matter of every data store shown in the supplied DFDs. A DFD store describes a logical collection of records; its relational design can use a main table together with detail, junction and lookup tables. The table count therefore does not need to equal the DFD store count.

| Store in the supplied DFDs | Corresponding ERD tables |
| --- | --- |
| D1 User Accounts | `user_accounts`, `user_role`, `faculty`, `laboratory_staff`, `class_representative` |
| D2 Reservation & Approval Records | `reservations`, `reservation_items`, `reservation_students`, `reservation_history`, `approvals` |
| D3 Laboratory Schedule | `laboratory_schedule`, `class_assignments`, with shared room and class lookups |
| D4 Equipment Inventory | `inventory`, `item_categories` |
| D5 Borrowing Slip Records | `borrowing_slip_records`, `borrowing_equipment`, `borrowing_student` |
| D6 Clearance Records | `clearance_records` |
| D8 Knowledge Base | `approved_laboratory_information` |
| D9 Chat Interaction History | `chat_history` |
| D10 Disposal Records | `disposal_records` |
| D11 Laboratory Usage Logs | `laboratory_usage_logs`, `laboratory_usage_items` |
| No D7 store appears in the supplied DFDs | `daily_task_records` is present in the ERD |

The other seven shared tables are `department`, `section`, `term`, `laboratory_type`, `subjects`, `students` and `rooms`. They provide referenced identities and reusable values across accounts, schedules, reservations, borrowing and other records. They do not automatically require seven additional DFD stores. `user_role` and `item_categories` are also lookup tables, listed beside the stores they directly support above.

Linked records retain their own fields and relationships. For example, `reservation_students` links a reservation to its students, `reservation_items` holds the requested items and quantities, and `borrowing_equipment` records the actual issue and return quantities. These tables explain the contents of the logical reservation and borrowing stores at greater detail.

## Alignment findings

Reservations and approvals are already separate tables in the ERD: `approvals.reservation_id` links each decision to its reservation, while the decision, reviewer, remarks and decision time belong to `approvals`. The supplied DFDs still visibly combine them as **D2 Reservation & Approval Records** in Level 1, the combined Level 2 diagram and the relevant separate Level 2 process pages. No D12 store appears. A combined logical DFD store can map to both tables, so this is compatible with the existing ERD. If Reservations and Approvals are intended to be separate DFD stores as well, their labels and read/write flows must be split consistently across those pages; D2 Reservations and D12 Approvals would retain the other existing store numbers.

The ERD also contains `daily_task_records`, but the supplied DFD pages contain neither a D7 store nor Daily Task labels. If Daily Tasks remain in the intended system scope, the DFDs need the corresponding store and process flows. Completed laboratory usage is already represented separately by D11 and the two usage tables; it should not stand in for Daily Tasks.

This review and transfer preserve all existing DFD content. The proposed schema, application code and paper were not changed. Knowledge Base and Chat History remain marked as planned Sprint 4 records in the copied ERD.
