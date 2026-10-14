# ERD and DFD data-store correspondence

Updated October 15, 2026 for the [proposed ERD](https://app.diagrams.net/#G1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D): **19 tables, 153 typed fields and 37 PK-FK relationships**. Each in-scope numbered DFD store has a matching main table, with necessary detail/reference tables. Reservations and Approvals remain separate at the user's request. See [design details](erd-simplification.md).

| Supplied DFD store | Matching main ERD table | Supporting records |
| --- | --- | --- |
| D1 User Accounts | `user_accounts` | `students` supplies the representative's student identity |
| D2 Reservation & Approval Records | `reservations` | `reservation_items`, `reservation_students`, `reservation_history`; approval decisions are in separate `approvals` |
| D3 Laboratory Schedule | `laboratory_schedule` | `rooms`, `class_assignments`, `term` |
| D4 Equipment Inventory | `inventory` | Laboratory/category are fields |
| D5 Borrowing Slip Records | `borrowing_slip_records` | `borrowing_equipment`, `borrowing_student` |
| D6 Clearance Records | `clearance_records` | Links to the actual borrowed item/student |
| D8 Knowledge Base | Excluded | Sprint 4 |
| D9 Chat Interaction History | Excluded | Sprint 4 |
| D10 Disposal Records | `disposal_records` | Inventory and optional broken-return link |
| D11 Laboratory Usage Logs | `laboratory_usage_logs` | One completed-slip reference and completion timestamp; item details reuse borrowing rows |
| No D7/Daily Task store appears | `daily_task_records` retained in Sprint 1-3 scope | No D7 number is invented |

D1, D2, D3, D4, D5, D6, D10 and D11 correspond to the main tables listed above. The diagram shows table names only; data-store subtitles are removed for readability. The `approvals` table remains independent of `reservations` and links by FK; it is not assigned an invented D12 number. The supplied DFDs still combine these records under D2, which is the deliberate exception to direct main-table correspondence.

## Remaining DFD scope differences

Daily Tasks belong to backlog item 15, but the supplied DFDs have no corresponding store or flows. The ERD retains their separate table. D8/D9 and chatbot flows remain on the other diagram pages, which retain their wider system scope; those pages are preserved by this ERD-only revision. A future strictly Sprint 1-3 DFD revision can reconcile these labels and flows together.

The separate [October 15 review copies](system-alignment-recheck.md) now add D7 and its Daily Task flows, retain this latest 19-table typed ERD, and identify D8/D9 as planned stores outside the Sprint 1-3 schema. That review does not edit the original DFD pages. D11's proposed table remains distinct from the current prototype's usage view over Completed slips.

## Revision and verification

The original 31-table page was transferred on October 14 as tab 42. The first October 15 simplification reduced it to 18 tables and treated D11 as a view. The user's clarification replaces sample values with SQL types, limits key labels to PK/FK and requests a matching main table for each store. Restoring the minimal D11 log yields the current 19-table model without restoring duplicate usage-item records.

The same tab name, ID and position are retained. All 41 other pages match the latest downloaded source byte for byte. Recent user note removals and all field labels/types and relationship cardinalities are preserved. The readability revision uses compact table placement, larger fonts, bordered rows, PK/FK ordering, separate endpoint positions and routes with no shared segments. Model checks and exported SVG checks verify labels, types, references, spacing, marker clearance and routes; official draw.io Desktop renders were visually reviewed. Current evidence remains in ignored `artifacts/erd-readability-20261015/`.

This is a proposed relational design. No application migration, paper edit or other diagram-page update is included.
