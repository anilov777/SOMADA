# Sprint 1-3 prototype coverage

The supplied system PDF is the source for this mapping: Product Backlog (Table 1, pages 10-16), Event Tables (Table 2, pages 17-22), Use Case Diagram (Figure 2, page 22), and Use Case Full Descriptions (Tables 3-15, pages 23-41). The source PDF is preserved in the ignored local archive and is not published with the application.

The sprint column in the Product Backlog determines scope. The October 15 review uses the current original paper and diagrams confirmed by the user; see [the current alignment review](system-alignment-recheck.md). Inventory forecasting has been removed from the entire project scope, including former backlog item 10F. It is not a planned Sprint 4 extension.

| Sprint | Backlog IDs | Screens / prototype behavior |
| --- | --- | --- |
| 1 | 01 | Existing login, six role workspaces, session checks, lab restrictions, Profile, Log-out, inactive account rejection |
| 1 | 02 | Existing Account Management extended with server-session persistence, create/edit/delete validation, temporary credentials, Faculty/Class Representative management aliases |
| 1 | 03 | Existing Physics/Circuits request selection, schedules, room/resource availability; requester read-only Schedule screen now filled |
| 1 | 10 | Existing Head Laboratory and assigned Staff inventory CRUD and image editors retained; shared stock integrated with issuing/returns |
| 2 | 04A | Existing Faculty Laboratory Activity form retained; validated On-Schedule requests become Approved without academic review |
| 2 | 04B, 04C | Existing Group/Student Only request forms retained; assigned Faculty review; Out-of-Schedule Faculty requests route to Dean; Class Representatives confirm assigned Faculty unavailability before Dean routing |
| 2 | 05 | Requester Reschedule and Cancel with confirmation, room/resource revalidation, approval reset, and history; invalid changes preserve the prior record |
| 2 | 06 | Faculty Request Review with final Approve/Reject, rejection remarks, repeat-decision protection, assigned reviewer checks |
| 2 | 07 | Existing Dean queue, request review dialog, decisions and decision history retained |
| 2 | 08 | My Reservation / Reservation Status, borrowing slip details, and read-only student Clearance Status, including completed/cancelled/rejected histories |
| 2 | 15 | Existing Head Laboratory schedule maintenance retained; Daily Tasks added; laboratory usage logs generated from completed returns |
| 3 | 11 | Approved Reservation Requests -> Issue Items -> Ongoing Borrowing Slip, with actual borrowers and stock deductions |
| 3 | 12 | Process Return with returned/broken/lost/consumed accounting, equipment-consumption rejection, full-transaction validation, and one-time completion |
| 3 | 13 | Clearance Management: select a broken/lost outcome, choose accountable student from the slip, create clearance, verify settlement; Class Representatives view assigned class outcomes |
| 3 | 14 | Waste Disposal with quantity, reason, physical stock source, and hazardous classification; prevents disposing missing/lost units and duplicate broken-stock disposal |
| 3 | 16 | Head Laboratory and Staff dashboards show current stored inventory, active requests, completed sessions, and low-stock/maintenance attention |

The remaining planned Sprint 4 features are 09 (Q&A chatbot) and 17 (Lab End-Term Reports). Their blank destinations have been removed from active navigation. Inventory forecasting is removed completely; low-stock notices remain available.

The existing Faculty/Class Representative dashboard layouts and sample summary presentations remain for visual continuity. Operational dashboards, queues, stock and transactions are connected to shared prototype records. The prototype uses the supplied demo class choices rather than a live registrar roster; credentials and communication are simulated inside the application.

Disposal and daily tasks remain separate from usage logs. A completed session is represented by its completed borrowing slip, so repeated return submissions cannot create duplicate usage records. Clearance requires a recorded broken/lost outcome and a borrower on that slip.

Verification uses `scripts/check-prototype.cjs` against a fresh built server. It exercises every active role route, approval, issue, return, invalid-data rollback, clearance visibility/settlement, laboratory access, disposal, tasks, cancellation/rescheduling, account provisioning/deactivation, and responsive bounds. `scripts/check-security.cjs` adds identity, ownership, stock, transaction, and UI regression checks; `scripts/check-source.cjs` checks module reachability and private server/browser boundaries. Screenshots are generated in ignored `artifacts/prototype`.

The fixed Class Representative walkthrough maps to timetable section `CPE22A`. Managed representatives see their stored section's clearance records; requests cannot expand assignment visibility. Fixed login passwords are configured through private environment variables. See [security configuration](security.md) and [cleanup record](cleanup.md).
