# ERD PK-FK relationship reference

The original [proposed ERD](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D) uses black connectors with crow's-foot notation. Matching relationship IDs and colors have been removed. This reference lists the source primary key and destination foreign key for each connection.

The current model contains 18 tables, 146 typed field rows and 36 relationships. SQL types, PK/FK ordering, row borders and cardinalities retain their existing meaning. Daily Tasks remain removed.

| PK source | FK destination |
| --- | --- |
| `user_accounts.account_id` | `class_assignments.faculty_account_id` |
| `term.term_id` | `class_assignments.term_id` |
| `rooms.room_id` | `laboratory_schedule.room_id` |
| `term.term_id` | `laboratory_schedule.term_id` |
| `class_assignments.class_assignment_id` | `laboratory_schedule.class_assignment_id` |
| `students.student_id` | `user_accounts.student_id` |
| `class_assignments.class_assignment_id` | `user_accounts.class_assignment_id` |
| `reservations.reservation_id` | `reservation_students.reservation_id` |
| `students.student_id` | `reservation_students.student_id` |
| `reservations.reservation_id` | `reservation_items.reservation_id` |
| `inventory.inventory_id` | `reservation_items.inventory_id` |
| `reservations.reservation_id` | `reservation_history.reservation_id` |
| `user_accounts.account_id` | `reservation_history.changed_by_account_id` |
| `user_accounts.account_id` | `reservations.requester_account_id` |
| `rooms.room_id` | `reservations.room_id` |
| `class_assignments.class_assignment_id` | `reservations.class_assignment_id` |
| `laboratory_schedule.schedule_id` | `reservations.schedule_id` |
| `user_accounts.account_id` | `reservations.reviewer_account_id` |
| `reservations.reservation_id` | `approvals.reservation_id` |
| `user_accounts.account_id` | `approvals.reviewer_account_id` |
| `reservations.reservation_id` | `borrowing_slip_records.reservation_id` |
| `user_accounts.account_id` | `borrowing_slip_records.issued_by_account_id` |
| `user_accounts.account_id` | `borrowing_slip_records.received_by_account_id` |
| `borrowing_slip_records.borrowing_slip_id` | `borrowing_student.borrowing_slip_id` |
| `students.student_id` | `borrowing_student.student_id` |
| `borrowing_slip_records.borrowing_slip_id` | `borrowing_equipment.borrowing_slip_id` |
| `reservation_items.request_item_id` | `borrowing_equipment.request_item_id` |
| `inventory.inventory_id` | `borrowing_equipment.inventory_id` |
| `borrowing_equipment.borrowing_item_id` | `clearance_records.borrowing_item_id` |
| `borrowing_student.borrowing_student_id` | `clearance_records.borrowing_student_id` |
| `user_accounts.account_id` | `clearance_records.raised_by_account_id` |
| `user_accounts.account_id` | `clearance_records.settled_by_account_id` |
| `inventory.inventory_id` | `disposal_records.inventory_id` |
| `borrowing_equipment.borrowing_item_id` | `disposal_records.borrowing_item_id` |
| `user_accounts.account_id` | `disposal_records.recorded_by_account_id` |
| `borrowing_slip_records.borrowing_slip_id` | `laboratory_usage_logs.borrowing_slip_id` |
