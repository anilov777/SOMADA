# SOMADA alignment review — 15 October 2026

This review starts from the current original Google Doc and draw.io file confirmed by the user, and GitHub main a1b4e47214404fac107f5d9cf0a7168306122de2. Application code is unchanged from the live-test baseline d68e98e263b27e876526236531fe174363130c5f. It supersedes conclusions based on the earlier prototype UI. The paper's embedded diagram images are known to be outdated and are excluded from the wording and flow comparison. The revised figures are now inserted in the document copy.

## Revised copies and current availability

- [Revised Google Doc](https://docs.google.com/document/d/1lCBSUM0PGUEiZVsG7_jGAfl6TLxsVcZgc_mpP2wLrRo/edit)
- [Revised draw.io](https://drive.google.com/file/d/1u-59rO5BgO5hH-PCPmX1AgChF60AcZfs/view)

This review edited copies only; it did not edit the originals. The copies preserve the latest source edits and apply the wording and flow corrections listed below. The proposed system does **not yet fully match all paper requirements**; the implementation gaps below remain open.

The deployed site returned **HTTP 502 / Bad Gateway** during the final additional account check and on retry, before this documentation commit. Earlier role logins and the request-to-return test succeeded. A later public reachability check also timed out after 20 seconds. The cause of the Render outage was not established; it must not be presented as a failed login rule or a successful final account test.

## Current sources and confirmed updates

- Paper: https://docs.google.com/document/d/1AalYOjsPALT3G3tkfTnSfFPN73blXq5LMducYvncy14/edit
- Diagrams: https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view
- Current prototype: https://somada-laboratory.onrender.com/
- Repository: https://github.com/anilov777/SOMADA

GitHub has seven application/UI commits since the earlier review, followed by the ERD documentation commits 6988c65 and a1b4e47. They introduce four role choices before sign-in, validate the selected role, consolidate Faculty/Class Representative accounts inside Account Management, display generated login details once, replace inventory tables with cards, add actual usage dashboard charts, and simplify page headings. Transaction stores have no rule changes; the account store adds the created account's role to the returned login-detail card.

The paper adds “student laboratory clearances” to its scope paragraph. The latest draw.io changes include ACT 2's Confirm account labels, removal of the two handover label fragments, simpler Class Representative details, and a background-size adjustment in ACT 3 Reservations. The account edits and new background size are preserved. The ACT 3A background was also aligned behind its flow to remove the blank side panel. A final refresh also found the new simplified ERD. The remaining 39 page models are unchanged from the previous snapshot. The first text-only comparison missed object-wrapped labels; the complete comparison inspects their labels, styles, geometry and relationships.

All six supplied accounts signed in on the deployed site during this recheck. The new role chooser rejected a Faculty account under Dean, with the expected message. “Laboratory Personnel” groups Head Laboratory, Physics Laboratory Staff and Circuits Laboratory Staff; it does not merge their permissions.

## Latest ERD refresh

The source ERD changed twice during review: 6988c65 simplified the schema, then a1b4e47 added SQL types, restored the minimal D11 log table and preserved the user's note removals. Both copies now use the latest 19 tables, 153 individually editable typed fields and 37 relationships. The complete ERD model, including table positions, routes, types and removed notes, is preserved; its copy tab receives a star. The earlier ERD image is replaced in the paper.

D11 maps to the proposed laboratory_usage_logs table, with one log per Completed slip and item details read from the existing borrowing rows. The prototype currently derives usage directly from Completed slips. D7 maps to Daily Task Records. D8/D9 remain planned chatbot stores in the wider DFDs and are intentionally outside this Sprint 1–3 ERD. The physical database is still proposed; current deployment uses server memory.

## Source mismatches flagged before copy edits

| Priority | Location | Current mismatch | Proposed correction |
| --- | --- | --- | --- |
| High | Paper scope/current status/backlog 10F/event table/Manage Inventory/gap 14; Use Case, Level 1, Level 2, ACT 5, Swimlane, Updated Sequence 4, Deployment | Inventory forecasting still appears although it is removed from the intended system. | Delete complete forecast-only rows, branches, messages and their connectors. Keep low-stock notices. |
| High | ACT 1, Updated Sequence 1; paper login steps | Login starts with Account ID/password, omitting the deployed role chooser and selected-role mismatch. | Add Choose Role before Login Details, group laboratory roles under Laboratory Personnel, and reject a mismatched role without a session. |
| High | ACT 5 and Updated Sequences 4–5 | Diagrams keep a reservation Ongoing until damage/loss is settled. Current code and paper return event complete a fully accounted return first. | Reject incomplete/invalid return without changing stock. When Returned + Broken + Lost + Consumed equals Issued, save Completed and record usage once. Clearance follows separately. Equipment cannot be consumed. |
| High | Deployment and sequence record lifelines | Physical database/cloud services are drawn as active. | Show browser HTTPS to one Render Node/Next.js service and its temporary server memory. Name sequence record lifelines System Records with logical D-store references. |
| High | Paper Table 13 Generate End-Term Report | System steps and exceptions are copied from approval review. | Replace with planned laboratory/term selection, data checks, report sections, export and missing/no-data outcomes. |
| Medium | Level 1, Level 2 Process 6, ACT 6, Use Case and Context | Head Laboratory daily tasks appear in backlog 15, code and Sequence 5 but are missing from these diagrams. | Add daily-task action, permission/details checks and D7 Daily Task Records; keep tasks separate from completed usage. |
| Medium | Paper scope/dashboard description | Paper describes time spent in the lab; current Professor / Requester Usage counts completed sessions. | State completed session counts. Current charts also show quantities of consumed materials and latest borrowing records. |
| Medium | Paper narrative and sequence headings | Six Level 1 processes are described as five, because sequences combine Login and Accounts. | Explain Sequence 1 = DFD 1.0 + 2.0; Sequence 2 = 3.0; Sequence 3 = 4.0; Sequence 4 = 5.0; Sequence 5 = 6.0. |
| Medium | ACT 5 clearance reference | Clearance is referenced as 5.3. | Use 6.3; 5.3 is item issue. |
| Medium | Paper scope/sign-in event and Manage Reservation Requests Actors | Dean is omitted from some role lists; one Actors cell contains use-case names. | Include Dean; use Head Laboratory and the two Laboratory Staff roles in the request-processing Actors field. |
| Medium | Updated Sequence 5 vs backlog 17 | Report table labels differ. | Use Average Equipment Use, Top 5 Equipment & Consumables, Laboratory Frequency Usage and Recent Activity; mark reporting Planned. |
| Medium | Paper gap analysis/chatbot vs backlog 09 | Chatbot can appear to answer schedules/status or perform actions. | Keep planned laboratory information, equipment information/current availability and operating hours; direct scheduling/status to their own pages. |
| Medium | Backlog status column | Many implemented Cycle 2–3 rows remain Not Started. | Mark demonstrated work Started, with acceptance and known incomplete requirements still explicit. Do not claim final acceptance. |

## Implementation gaps that wording changes cannot fix

1. Requests sent to Faculty still use the fixed demo Faculty account. The selected class can display a different Faculty name. The saved managed Faculty assignment is not used to resolve the reviewer.
2. The requester can select timetable classes from the shared demo list instead of only the logged-in account's real assignments.
3. New requests have no actual future-date or two-day advance check. Cancel/reschedule uses the static 7 March 2026 prototype reference, so past dates may be treated as upcoming.
4. Class Representative and Faculty dashboard counters and recent-request cards remain fixed sample presentations. The new design removed their sample footer, but their data did not become live. Their operational reservation pages use stored records.
5. Notifications remain a searchable history of request events loaded on page access. No email or push service is connected. Removing the old “No notification was sent” captions did not implement delivery.
6. Accounts, sessions, requests, inventory and operations remain in server memory. They reset on restart. The MAIN ERD is a proposed permanent relational design, not the deployed data store.
7. Chatbot and End-Term Report remain planned and have no active routes. Keep their intended diagrams clearly marked Planned. Inventory forecasting is removed completely.
8. Clearance can be Cleared or Replaced after Head Laboratory records verification notes. Replaced does not add replacement stock and no payment is processed.
9. Incident outcomes are recorded during return, not by a separate student damage-report submission.
10. Low-stock attention uses a fixed stock quantity of five or fewer. The new charts count sessions, not hours or term-filtered use.
11. The ERD's SQL types describe a future relational database. The prototype uses string record references and nested in-memory objects rather than these typed tables; adding the database will require explicit mapping and constraints.

## Cross-reference matrix

| Backlog | Paper event/use case | Current system behavior | Activity / updated sequence |
| --- | --- | --- | --- |
| 01 | Log In | Four role choices, six actual roles, active-account and selected-role checks; role dashboard | ACT 1 / Sequence 1; add chooser and mismatch outcome |
| 02 | Manage Account | Head Laboratory creates/edits/removes Faculty and Class Representative accounts; generated login details shown once | ACT 2 / Sequence 1; preserve user's account confirmation edits |
| 03 | Check Availability | Lab/room timetable and resource preview; preview does not save a request | ACT 3B / Sequence 2 |
| 04A | Faculty scheduled laboratory activity | Valid On-Schedule activity becomes Approved without another academic review | ACT 3A/3C / Sequence 2 |
| 04B | Class Representative On-Schedule request | Group or one student; Pending Faculty Approval; actual reviewer assignment gap remains | ACT 3A/3C / Sequence 2 |
| 04C | Out-of-Schedule request | Faculty goes to Dean; representative chooses Faculty or Dean with unavailability confirmation | ACT 3A/3C / Sequence 2; future/two-day gap stays explicit |
| 05 | Cancel / reschedule own request | Ownership and eligibility checks; invalid reschedule preserves original; valid change rechecks holds and review | ACT 3A/3B / Sequence 2; static reference-date gap |
| 06–07 | Faculty / Dean review | One final selected reviewer, approve/reject; rejection needs reason and releases holds | ACT 3C / Sequence 2 |
| 08 | View reservation / class clearance | Requesters see own requests; representative sees permitted class clearance | ACT 3A, ACT 6 / Sequences 2, 5 |
| 09 | Ask Laboratory Questions | Planned feature; no active chatbot | ACT 4 / Sequence 3, explicitly Planned |
| 10 | Manage Inventory | Lab-specific inventory cards, filters, item kinds, stock and Usable/Maintenance condition | ACT 5 / Sequence 4 |
| 10F | Inventory Forecast | Removed from intended project scope; no runtime implementation | Remove selected forecast branches and paper rows |
| 11–12 | Issue / return equipment and materials | Approved/unissued only; real borrowers; stock deduction once; full valid outcomes then Completed | ACT 5 / Sequence 4; fix completion/clearance ordering |
| 13 | Create / settle student clearance | Head Laboratory selects actual borrower from Completed broken/lost slip; separate Open/Cleared/Replaced | ACT 6 / Sequence 5; keep completion separate |
| 14 | Waste disposal | Physical stock or recorded broken source; lost items cannot be disposed; excluded from use summaries | ACT 5 / Sequence 4 |
| 15 | Schedule / usage / daily tasks | Head Laboratory schedule conflict checks; usage derived from Completed slips; separate Head-only tasks | ACT 6 / Sequence 5; add missing D7/task branches |
| 16 | Operational dashboard | Current inventory/request totals and completed-return charts, refreshed from server records | ACT 6 / Sequence 5; describe counts accurately |
| 17 | End-Term Report | Planned feature; completed logs are available | ACT 6 / Sequence 5, planned report branch |

## Plain-language terms

Use Credentials → Login Details; Validate → Check; Establish Role-Based Session → Start Session With Allowed Access; CRUD → Add, Edit, or Remove; Reconcile Return → Check and Record Returns; Compile Reporting Metrics → Calculate Report Figures; Procurement → Purchase of Parts; Encoding → Entering Information. Keep exact role/status names, TypeScript/Next.js/React names, standard UML/DFD notation, and accurate database key/field identifiers with simple explanations.

The per-cell wording list is kept separately so each changed tab has an exact source-to-replacement record. Exclude the tab ACT 3 - Equipment & Borrowing and preserve all out-of-scope historical tabs. Those historical tabs may still contain forecast text; they are not current project scope.





## Live tests performed on this revision

| Check | Observed result |
| --- | --- |
| Sign in with all six supplied roles | Passed earlier in the review; each opened its role workspace. |
| Select Dean and use a Faculty account | Rejected with the selected-role mismatch; no signed-in session. |
| Circuits Staff attempts Physics inventory | Redirected to the Circuits workspace. |
| Class Representative Student Only request | Required student details checked; the labeled Circuits request reached Faculty review. |
| Reject without a reason | Blocked; no rejection was saved. |
| Approve the audit request, then issue one Breadboard | Saved Approved, then created an Ongoing borrowing slip and deducted stock once. |
| Submit a return with the issued unit unaccounted for | Rejected; no partial return saved. |
| Return the single working Breadboard | Slip/request became Completed; stock restored to its original quantity of 10. |
| Refresh staff dashboard | The completed session appeared once under Professor / Requester Usage as a session count. |
| Final additional account check | Could not continue: Render returned HTTP 502 twice. |

The labeled test request was `DEMO-C4A30BB4-E0F2-48A1-8942-89FEB13F90AD`, with slip `BS-5F72ED31`. Only this new record was approved and issued during this recheck; other existing requests were not decided. No fresh clearance, disposal, task or account creation was completed during this recheck. Those flows were inspected against current source and the local regression checks, so they are not described as newly passed live end-to-end tests.

Records are temporary. A restart or the Render deployment triggered by publication can remove the audit request and reset the stock/usage display.

## Sequence changes

| Sequence | Matching activities / DFD | Revised interaction |
| --- | --- | --- |
| 1 | ACT 1–2; DFD 1.0–2.0 | Head Laboratory account checks and one-time manual handover; choose sign-in role; reject wrong role/inactive account; permitted edits/deletion. |
| 2 | ACT 3A–3C; DFD 3.0 | Read-only availability, requester paths, review confirmation, one Faculty **or** Dean decision, cancellation/rescheduling and no-write errors. Fixed reviewer and date-rule gaps are stated. |
| 3 | ACT 4; DFD 4.0 | Planned laboratory information questions; answer from approved records, or explain unavailable/unsupported information. No reservation or stock changes. |
| 4 | ACT 5; DFD 5.0 | Inventory, approved issue, complete return accounting, completion before separate clearance, and physical disposal checks. Forecast branch removed. |
| 5 | ACT 6; DFD 6.0 | Separate clearance/settlement, schedules, completed usage, actual dashboard counts, Head-only daily tasks, and planned end-term report. |

All five retain the source sequence style: Verdana 12 labels, original participant/header and actor sizes, narrow activation bars, solid call arrows, dashed return arrows and interaction frames. The editable tabs keep the complete diagrams; the paper uses 19 sequence continuation parts with repeated participants.

## Evidence in current code

- Four sign-in choices and their six-role mapping: [login-roles.ts](../src/features/demo-auth/login-roles.ts). The selected role check occurs before creating the session in [login route](../src/app/api/demo/login/route.ts).
- Fixed Faculty reviewer and static reference date: [request store](../src/server/requests/store.ts), particularly `reviewerPrincipalId` and `PROTOTYPE_TODAY`. Shared timetable choices and schedule checks: [room availability](../src/features/lab-dashboard/room-availability.ts).
- Complete return validation, one-time completion, separate clearance, settlement, disposal and tasks: [operations store](../src/server/operations/store.ts).
- Temporary records: [account store](../src/server/accounts/store.ts), [session store](../src/server/auth/session.ts), and the request/inventory/schedule/operations stores.
- Requester sample summaries: [dashboard home](../src/features/lab-dashboard/dashboard-home.tsx) reads [dashboard snapshots](../src/features/lab-dashboard/demo-data.ts). Operational views use server records in [operations page](../src/features/prototype/operations-page.tsx).
- One-time login details and Copy login details: [account credentials](../src/features/accounts/account-credentials.tsx).
- Current deployment: [Render Blueprint](../render.yaml). Publishing to main triggers deployment; the database shown in the ERD is still proposed.

## Verification of the copies

- The draw.io has 42 pages: exactly 20 reviewed pages have a trailing ` *`. All other 22 complete page blocks are byte-for-byte unchanged, including the excluded `ACT 3 - Equipment & Borrowing` tab. Names, IDs and order are retained apart from the star.
- Native XML validation found no duplicate IDs or broken parent/source/target references. All 20 reviewed pages were rendered and visually checked. Readback of the final uploaded file matched the checked local file: SHA-256 `7d0028a4de38dd68504c363065e41f9e4175725b1a7f6324b9b820c6c0a9cf22`.
- There are no forecast references in the paper copy or any of the 20 reviewed diagram pages. Out-of-scope historical tabs are preserved and may still contain old forecast wording.
- The paper retains 17 native tables, including the backlog and event tables with forecast-only rows removed. Thirteen demonstrated backlog entries were changed from Not Started to Started; this is not final acceptance.
- The document contains 42 figure images, including the unchanged Agile figure, the missing Level 1 diagram, all three reservation activities and the current proposed ERD. The final PDF has 81 Letter pages with one-inch margins.
- Native readback and PDF review verified Times New Roman styling, captions on the same page as each figure, no image outside the page margins, all 34 contents-page entries linked to existing headings, and refreshed page numbers.
- Current-code checks passed: TypeScript `--noEmit`, source reachability, hosting configuration, and the security/transaction regression suite. Application code was not modified by this documentation review.

Local source snapshots, full before/after wording records, figures, XML manifests and PDF previews are kept outside the Git repository. The full diagram wording record contains 163 changed labels and 104 removed or consolidated fragments. These counts exclude the five rebuilt sequence message structures.
