# ERD relationship reference

The original [proposed ERD](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D) uses the same relationship ID at its PK and FK ends. Match those two badges to identify the connection; hover over either badge to see the complete source and destination. Connector color matches the destination table's heading. These IDs are diagram references, not additional database fields or key labels.

The current model contains 18 tables, 146 typed field rows and 36 relationships. SQL types, PK/FK ordering, row borders and cardinalities retain their existing meaning. Daily Tasks remain removed.

| ID | PK source | FK destination |
| --- | --- | --- |
| R01 | `user_accounts.account_id` | `class_assignments.faculty_account_id` |
| R02 | `term.term_id` | `class_assignments.term_id` |
| R03 | `rooms.room_id` | `laboratory_schedule.room_id` |
| R04 | `term.term_id` | `laboratory_schedule.term_id` |
| R05 | `class_assignments.class_assignment_id` | `laboratory_schedule.class_assignment_id` |
| R06 | `students.student_id` | `user_accounts.student_id` |
| R07 | `class_assignments.class_assignment_id` | `user_accounts.class_assignment_id` |
| R08 | `reservations.reservation_id` | `reservation_students.reservation_id` |
| R09 | `students.student_id` | `reservation_students.student_id` |
| R10 | `reservations.reservation_id` | `reservation_items.reservation_id` |
| R11 | `inventory.inventory_id` | `reservation_items.inventory_id` |
| R12 | `reservations.reservation_id` | `reservation_history.reservation_id` |
| R13 | `user_accounts.account_id` | `reservation_history.changed_by_account_id` |
| R14 | `user_accounts.account_id` | `reservations.requester_account_id` |
| R15 | `rooms.room_id` | `reservations.room_id` |
| R16 | `class_assignments.class_assignment_id` | `reservations.class_assignment_id` |
| R17 | `laboratory_schedule.schedule_id` | `reservations.schedule_id` |
| R18 | `user_accounts.account_id` | `reservations.reviewer_account_id` |
| R19 | `reservations.reservation_id` | `approvals.reservation_id` |
| R20 | `user_accounts.account_id` | `approvals.reviewer_account_id` |
| R21 | `reservations.reservation_id` | `borrowing_slip_records.reservation_id` |
| R22 | `user_accounts.account_id` | `borrowing_slip_records.issued_by_account_id` |
| R23 | `user_accounts.account_id` | `borrowing_slip_records.received_by_account_id` |
| R24 | `borrowing_slip_records.borrowing_slip_id` | `borrowing_student.borrowing_slip_id` |
| R25 | `students.student_id` | `borrowing_student.student_id` |
| R26 | `borrowing_slip_records.borrowing_slip_id` | `borrowing_equipment.borrowing_slip_id` |
| R27 | `reservation_items.request_item_id` | `borrowing_equipment.request_item_id` |
| R28 | `inventory.inventory_id` | `borrowing_equipment.inventory_id` |
| R29 | `borrowing_equipment.borrowing_item_id` | `clearance_records.borrowing_item_id` |
| R30 | `borrowing_student.borrowing_student_id` | `clearance_records.borrowing_student_id` |
| R31 | `user_accounts.account_id` | `clearance_records.raised_by_account_id` |
| R32 | `user_accounts.account_id` | `clearance_records.settled_by_account_id` |
| R33 | `inventory.inventory_id` | `disposal_records.inventory_id` |
| R34 | `borrowing_equipment.borrowing_item_id` | `disposal_records.borrowing_item_id` |
| R35 | `user_accounts.account_id` | `disposal_records.recorded_by_account_id` |
| R36 | `borrowing_slip_records.borrowing_slip_id` | `laboratory_usage_logs.borrowing_slip_id` |

For example, R31 connects `user_accounts.account_id` to `clearance_records.raised_by_account_id`, while R32 connects the same account key to `settled_by_account_id`. The matching badges distinguish these two links even where their routes run near one another.
