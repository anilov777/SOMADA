# Sequence / activity / deployed prototype review — 15 October 2026

The six supplied sequences do **not fully match** the original activity diagrams and deployed prototype. Their main paths are recognizable, but several checks and outcomes are omitted; some original activities also conflict with the running system.

Sources: [supplied sequence file](https://drive.google.com/file/d/1C7dKqV1HZTGtylQZWQSq8tFFJYq2fpJP/view), [original diagrams](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view), and [deployed prototype](https://somada-laboratory.onrender.com/). The review uses ACT 1, ACT 2, the three ACT 3 reservation/availability/approval pages, ACT 4, ACT 5 and ACT 6. The excluded ACT 3 - Equipment & Borrowing page and historical sequences are preserved.

## Findings and corrections

| Supplied sequence | Activity correspondence and deployed evidence | Correction in the imported version |
| --- | --- | --- |
| 1. Login | ACT 1 and the supplied sequence omit the role chooser. Live sign-in checks the selected role, Login Details and active account. A Faculty account selected under Dean was rejected. | Add role choice and form response, required-detail checks, account/role checks, session creation only on success and explicit error outcomes. |
| 2. Manage Accounts | ACT 2 shows checking details before saving. The supplied sequence jumps to saving and omits generated Login Details shown once, allowed assignments, linked-account removal restrictions and removal itself. Faculty's selection/handover is manual work, not an automated message or email. | Add checks and no-change outcomes, one-time Login Details for new accounts, edit/removal behavior and clearly identified manual handover. |
| 3. Reservations, Availability and Approvals | ACT 3A–3C include validation, availability failures, cancellation, rescheduling and routing choices absent from the supplied overview. Live availability preview saved no request. Scheduled Faculty activities became Approved without academic review; out-of-schedule Faculty activities went to Dean. Invalid rescheduling preserved the original. | Separate preview, submission, route selection, final review, own-status viewing, cancellation/rescheduling and staff request-list access. Keep failure outcomes explicit. Add notes for the fixed demo Faculty reviewer and date-rule implementation gaps. |
| 4. Laboratory Questions | ACT 4 reads approved information **and current stock**, distinguishes allowed/unsupported questions and saves the answer or explanation. The supplied sequence omits the current-stock source and collapses the branches. No active chatbot route or interface exists in the deployed version. | Follow ACT 4's intended branches and mark the entire sequence Planned. Do not claim it passed a deployed question-answer test. |
| 5. Equipment and Borrowing | The supplied sequence combines issue and return under an Approved-request guard, although return starts from an Ongoing slip. It omits quantity/type validation and exact completion/stock behavior. It also includes inventory forecasting, which is excluded from project scope. Live full return completed the session with a broken item before any student clearance existed. | Separate inventory, approved issue, Ongoing return and physical disposal. Require all issued units to be accounted for; Equipment cannot be Consumed. Complete the slip/request and expose usage before separate clearance. Remove the forecast branch. |
| 6. Administration and Reporting | The supplied sequence omits schedule conflicts, Completed-slip eligibility for clearance, settlement notes and current usage/dashboard behavior. End-term reporting/export is shown as active, but is not implemented. Live Class Representative access was view-only; settlement attempts were denied. | Add schedule checks/no-change errors; separate clearance creation, verified settlement and representative viewing. Show completed usage/session counts and consumed quantities. Mark end-term reporting Planned. |

## Wording flagged before correction

| Supplied wording | Imported wording |
| --- | --- |
| Class Rep. / Faculty | Class Representative / Faculty |
| Head Lab / Lab Staff; Head Lab / assigned Staff | Head Laboratory / Laboratory Staff, with assigned-laboratory access in the guard |
| Hand out / handout | Issue items |
| Save question and response | Save question and answer, or save the explanation |
| Open the allowed page | Open the role dashboard |
| Review stock needs / inventory forecast | Remove the forecast-only branch |
| Prepare the end-term report | Prepare the end-term report — Planned |
| Laboratory chatbot | Laboratory chatbot (Planned) |

## Fresh deployed tests

Testing used isolated browser sessions and labeled demonstration records. The Render service initially returned its 503 wake-up page, then served the application successfully. Browser tests were performed on the deployed interface; additional error and routing checks called the deployed API. Local source inspection is identified separately and is not counted as live execution.

| Test | Method | Observed result |
| --- | --- | --- |
| All six supplied roles sign in | Browser UI | Each reached its own workspace. |
| Faculty account selected under Dean | Browser UI | Selected-role mismatch; no new sign-in session. |
| Circuits Staff opens Physics workspace | Browser UI | Redirected to Circuits. |
| Staff opens account-management API | Deployed API | Denied with HTTP 403. |
| Invalid student ID in Student Only request | Browser UI | Continue remained disabled until a valid NU Student ID was entered. |
| Preview a future assigned class block | Browser UI plus API readback | Request records were unchanged; preview did not create a reservation. |
| Submit Student Only request with Breadboards and Resistor Kit | Browser UI | Saved Pending Faculty Approval with the selected class shown. |
| Reject without a reason | Browser UI | Blocked without saving a decision. |
| Approve and confirm the audit request | Browser UI | Saved Approved. The displayed class Faculty was J. Apduhan, while the actual decision was made by the fixed Faculty Demo account. |
| Issue two Breadboards and one Resistor Kit | Browser UI plus API readback | One slip created; request/slip Ongoing; stock deducted once. |
| Return with equipment units unaccounted for | Browser UI plus API readback | Error shown; stock and saved slip outcomes unchanged. |
| Try to consume reusable equipment | Browser UI | Equipment's Consumed field was disabled. |
| Return one working Breadboard, one broken Breadboard and consume the kit | Browser UI plus API readback | Slip/request Completed. Only the working Breadboard returned to available stock. No clearance had yet been created. |
| View completed usage and dashboard | Browser UI | Completed borrowing record was visible; dashboard showed one completed session and one consumed kit. |
| Create clearance for the actual borrower | Browser UI | Open clearance created for the recorded broken outcome. |
| Class Representative views clearance / attempts settlement | Browser UI and deployed API | Own-section record visible; no settlement actions; mutation denied with HTTP 403. |
| Record verified Replaced settlement | Browser UI plus API readback | Status changed to Replaced; available inventory did not increase automatically. |
| Dispose more than the recorded broken quantity | Deployed API | Rejected; no disposal saved. |
| Dispose the recorded physically present broken unit | Browser UI plus API readback | Disposal saved; available stock was not deducted a second time. |
| Create, edit and remove a temporary Faculty account | Browser UI | New Login Details shown once; edit saved; account removal required confirmation and succeeded. |
| Dean route without Faculty-unavailable confirmation | Deployed API | Rejected, with no new request saved. |
| Confirmed Class Representative Out-of-Schedule request | Deployed API | Saved Pending Dean Approval. |
| Conflicting / valid reschedule and cancellation | Deployed API | Conflict rejected without changes; valid revision saved; own unissued request could be cancelled. |
| Scheduled Faculty laboratory activity | Deployed API | Automatically Approved. |
| Out-of-Schedule Faculty activity | Deployed API | Pending Dean Approval; missing rejection reason blocked; final approval saved; second final decision blocked. |
| Past-date request | Deployed API | **Implementation gap confirmed:** a March 18 request was accepted despite the current October date. |
| Create/edit an inactive Class Representative account | Deployed API | Generated Login Details returned on creation; inactive login rejected; edit returned no new password. |
| Conflicting / free official schedule slot | Deployed API | Conflict rejected without schedule changes; valid slot saved; Staff schedule mutation denied. |
| Inventory add/edit/remove and invalid quantities/names | Deployed API | Labeled test item saved/edited/removed; negative stock and duplicate name rejected. |

The additional scripted API run contains 20 behavior checks plus two fixture cleanup checks. The inventory run contains five behavior checks, one authentication check and two stock-restoration checks. A reproduced implementation gap is an observed behavior, not a passed business requirement.

The full browser workflow used request DEMO-38CC64DC-1632-4C13-875B-A01D17DD9712, slip BS-5FA71352, clearance CLR-F1B5BC8B and disposal DSP-D6390235. Temporary account, schedule and standalone inventory fixtures were removed; additional API requests were cancelled. The two inventory quantities used by the completed browser test were restored after checking for unexpected intervening stock changes. Labeled completed/cancelled history remains until the prototype resets.

## Remaining activity and implementation mismatches

- ACT 1 still needs the role chooser and selected-role mismatch outcome.
- ACT 5 still keeps a fully accounted broken/lost return Ongoing until clearance, and refers to clearance as Process 5.3. The deployed behavior is Completed first, then separate clearance under Process 6.3. The imported SEQ-05/SEQ-06 reflect the deployed behavior.
- ACT 5 and original DFD/historical pages retain forecasting. The imported equipment sequence contains no forecast feature.
- ACT 4 and ACT 6 reporting should identify planned features; the current prototype cannot demonstrate chatbot answers or end-term report/export. Their imported sequences label those intended flows Planned.
- New requests do not enforce future-date/two-day constraints; cancellation/rescheduling uses the fixed March 7 prototype reference.
- Faculty review is assigned to the fixed demo Faculty login rather than the managed Faculty identified by the selected class.
- Requester dashboard counters remain sample presentations. Head Laboratory/Staff completed-usage figures are live session/quantity counts, not hours.
- Current records are temporary server-memory records, not a deployed permanent relational database. Restart/deployment resets demonstration data.

Manual Faculty selection and secure delivery of Login Details were inspected as intended human steps; no email or external handover was performed. Group-specific branches, a separate Lost-return scenario, every inventory condition, every permission combination and planned chatbot/report behavior were not independently exercised end to end. Their guards were checked against current source and activity intent; this review does not claim exhaustive branch coverage.

## Saved original diagrams

Added six corrected editable tabs, `SEQ-01` through `SEQ-06`, each marked with `*`, to the original draw.io file. It now has 50 tabs. The latest 44 existing pages are byte-for-byte unchanged, including the user's newer Level 2 DFD and ACT 2 edits. The source six-page sequence file, revised diagram copy, papers and application code were not modified.

The saved original was downloaded again and matched the validated local file byte for byte: SHA-256 `019cf6b8f8131af3853c083d02d27c9804f33a3f856931c750a292e01b087690`. Drive modification time: `2026-10-15T15:40:34.316Z`.

The latest preserved Level 2 DFD uses `AI Chatbot Answer` and `Question and Approved Iformation`. The latter contains a spelling error; the suggested wording is `Question and Approved Information`. Answer labels also need a consistent choice across the DFD/activity/sequence pages. These new DFD edits were flagged and preserved, rather than silently replaced during sequence insertion.

## Native diagram format and checks

Six corrected sequence tabs retain the supplied style: 24-pixel actor heads and original body stencil, 198-by-127 participant boxes, Arial 20-point message text, 21-point participant labels, narrow 12-pixel activations, pale frame headers, solid calls, dashed replies and straight message connectors. Vertical space grows to fit the added checks without shrinking the original message font.

The corrected diagrams contain 139 message arrows, including ten self-messages. Official draw.io exports were visually reviewed. All 317 rendered labels passed text/size checks; all non-self message routes were verified horizontal. Native IDs and references passed validation.

Local snapshots, browser evidence, API results, transformations and renders remain outside the repository.
