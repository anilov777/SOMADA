# ERD and DFD data-store correspondence

Updated October 15, 2026. Both the [original diagrams](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view) and [revised diagrams](https://drive.google.com/file/d/1u-59rO5BgO5hH-PCPmX1AgChF60AcZfs/view) contain the proposed **18-table, 146-field, 36-relationship** schema. Reservations and Approvals remain separate.

| DFD store | Main ERD table | Supporting records |
| --- | --- | --- |
| D1 User Accounts | user_accounts | students |
| D2 Reservation & Approval Records | reservations | reservation_items, reservation_students, reservation_history; separate approvals |
| D3 Laboratory Schedule | laboratory_schedule | rooms, class_assignments, term |
| D4 Equipment Inventory | inventory | Laboratory and category are fields |
| D5 Borrowing Slip Records | borrowing_slip_records | borrowing_equipment, borrowing_student |
| D6 Clearance Records | clearance_records | Actual borrowed item and student |
| D10 Disposal Records | disposal_records | Inventory and optional broken-return item |
| D11 Laboratory Usage Logs | laboratory_usage_logs | One completed-slip reference and completion timestamp |

D1, D2, D3, D4, D5, D6, D10 and D11 correspond to the main tables listed above. The diagram shows table names only; data-store subtitles are removed for readability. The `approvals` table remains independent of `reservations` and links by FK; it is not assigned an invented D12 number. The supplied DFDs still combine these records under D2, which is the deliberate exception to direct main-table correspondence.

D7 is retired. D8/D9 remain planned chatbot stores outside the Sprint 1–3 ERD. Remaining store numbers are retained to preserve references across diagrams. Approvals are stored separately from Reservations, while D2 deliberately groups them in the DFD.

The proposed D11 table is distinct from the prototype's current usage view over Completed borrowing slips. Its existing item rows provide quantities and outcomes without duplicate usage-item records. A completed slip may have at most one usage log.

See [schema details](erd-simplification.md) and [the project-wide removal record](feature-removal.md).

The original ERD now uses paired relationship IDs and destination colors to make its connections traceable. See the [relationship reference](erd-relationships.md). Table/store correspondence is retained.
