# Clearance rule and reservation/approval records — 16 October 2026

Later update: the user separated stores in Level 1 using D3 for Approval Records, and Level 2 has now been aligned to that numbering. Chat Support replaces the chatbot in the new requirements. See the [newer Chat Support and DFD review](chat-support-and-dfd-review.md) for the applied changes and remaining findings.

Reviewed the latest [original diagrams](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view) and [original paper](https://docs.google.com/document/d/1AalYOjsPALT3G3tkfTnSfFPN73blXq5LMducYvncy14/edit). The paper's inserted diagram images remain older references, as the user previously explained; the current draw.io tabs supply the current diagram definitions.

Applied the confirmed clearance rule and removed the feature-stage labels from the included diagrams. The proposed reservation/approval data-store split is **not applied**. No application code or Google Doc content was changed.

## Reservation and approval data stores — recommendation before changes

The current proposed ERD already separates `reservations` and `approvals`. The reservation contains the requested room, class, date/time, requester, current status and other request details. Each approval records its reservation, reviewer, request version, decision, remarks and decision time. This separation preserves the decision for the particular version reviewed, while the reservation retains its current status.

A separate ERD table does not automatically require a separate symbol in a logical DFD. A DFD describes what information processes keep and use; it need not reproduce every database table. [Visual Paradigm's DFD guide](https://www.visual-paradigm.com/guide/data-flow-diagram/what-is-data-flow-diagram/) distinguishes logical flow from implementation and defines stores in terms of information retained for later use. Accordingly, the existing combined store can be valid if its contents and mapping are explained.

For this project's cross-diagram consistency, **separating the two stores is recommended**, using these proposed labels:

| Proposed DFD store | Information kept | ERD mapping |
| --- | --- | --- |
| D2 — Reservation Records | Requester, participants, selected items, room/date/time, current request status and request history. | `reservations`, `reservation_students`, `reservation_items`, `reservation_history`. |
| D12 — Approval Records | The reservation/version reviewed, reviewer, Approve/Reject decision, remarks and decision time. | `approvals`. |

D12 is proposed to avoid renumbering existing stores or reusing D7, which formerly represented the removed Daily Tasks feature. The user-facing terms are **Reservation Records** and **Approval Records**.

For example, when Faculty approves a request, the system saves the decision in Approval Records and changes that reservation's current status to Approved in Reservation Records. Both actions are performed through the review process. There should be no direct store-to-store arrow. A scheduled Faculty activity that requires no academic review can be Approved in Reservation Records without inventing a human approval record.

### Affected diagrams if the split is accepted

| Included tab | Proposed change |
| --- | --- |
| LEVEL 1 DFD - 6 Major Process | Rename the existing D2 store to Reservation Records. Add Approval Records and the read/save flows for Process 3 — Manage Reservations, Availability & Approvals. The six major processes remain six; adding a store does not add a major process. Process 5's approved-reservation read still uses Reservation Records. |
| LEVEL 2 DFD — Process 3 panel | Rename the existing D2 instance. Keep availability and reservation submission/change data in D2. Process 3.3 — Send for Review and Save Decision saves the approval record to D12 and updates the reservation status in D2. Read the appropriate decision when showing decision/history details. Keep decisions tied to the version actually reviewed. |
| LEVEL 2 DFD — Process 5 panel | Rename its repeated D2 symbol. Approved request details and issue/return status updates remain reservation data; these should not be moved wholesale into Approval Records. |
| LEVEL 2 DFD — Process 6 panel | Rename its repeated D2 symbol. Completed reservation details remain reservation data. Current report figures do not require an approval-store connection just because D12 exists. |
| PDF - Deployment | Replace the combined D2 database entry with Reservation Records and add Approval Records. Reservation/Approval functions can remain one application component. |
| SEQ-03 — Reservations, Availability and Approvals | Clarify the save-decision message as saving the Approval Record and updating the Reservation Status. Its general records participant may remain combined; separate database tables do not force separate sequence lifelines. |

The Context Diagram has no internal data stores, so the split does not change it. Use cases, actors, activity routing and swimlane responsibilities also remain the same. The ERD already contains the separation and does not need restructuring for this proposal. SEQ-05 and SEQ-06 currently use general records participants and do not need an additional approval lifeline solely because a new DFD store is introduced.

### Affected parts of the paper if the split is accepted

| Paper location | Proposed update |
| --- | --- |
| 2.3.1 Data Flow Diagrams — Figure 4, Level 1 DFD | Replace the figure with the revised store/flow layout and explain the two stores. Figure 3, Context Diagram, is unaffected. |
| 2.3.2 Data Flow Diagram Level 2 — reservation/availability/approval figure (Figure 7) | Show where reservation details/status and approval decisions are saved separately. |
| 2.3.2 — equipment/borrowing and administration/reporting figures (Figures 9 and 10) | Update the repeated D2 names to Reservation Records; preserve their reservation reads/status updates. |
| 2.3.3 Entity-Relationship Diagrams | Retain the existing tables and add a short mapping explanation: D2 covers reservation records and related details; D12 covers approval records. |
| 2.3.6 Sequence Diagram — Reservations, Availability and Approvals (Figure 18) | Use the matching sequence wording for saving the decision separately and changing reservation status. |
| 2.3.7 Deployment Diagram — Figure 22 | Update the database-store entries to match the DFD. |
| 2.1.2 Event Tables — Table 2, “A pending request is reviewed” | Its response should say the system saves the approval decision and updates the reservation status. Add Approval Records to the destination alongside Reservation Records and the requester dashboard. |
| 2.1.4 Use Case Full Description — Table 11, Review and Approve Requests | Clarify the decision-saving step and postcondition: save the decision/reviewer/remarks/time in Approval Records, then update the current reservation status. |
| 2.1.1 Product Backlog — Table 1, Faculty review 06 and Dean review 07 | Optional clarification in the acceptance criteria that the final decision and reviewer/time are retained separately from the current request status. Existing role/routing requirements remain valid. |
| 2.2 Gap Analysis — Table 23, row 09 | Optional clarification of where the recorded decision, approver and time are kept. The proposed change already requires those details, so its meaning does not need rewriting. |

The objectives, scope and external reservation steps need no rewrite solely to split internal stores. Figure numbers in the current paper are duplicated in places; the section and caption identify the intended location above. No older embedded diagram has been treated as evidence that the current draw.io is wrong.

## Confirmed clearance rule — applied

The rule is:

1. At the end of the session, record the outcome of every issued item: working return, appropriate consumption, broken or lost.
2. Mark the borrowing record and reservation **Completed**, regardless of the number recorded as broken or lost. Invalid/missing item quantities are corrected before saving; breakage or loss itself does not prevent completion.
3. Only a recorded broken or lost item leads to clearance for the responsible student. With no broken or lost items, no clearance is created.
4. The separate student clearance starts **Open** and stays Open until Head Laboratory records a verified **Cleared** or **Replaced** settlement. It does not return the borrowing record to Ongoing.

For example, ten issued items recorded as six working returns, two broken and two lost account for all ten. Borrowing is Completed; clearance for the responsible student remains Open. Recording the session as Completed does not mean the student's responsibility has been settled.

Applied diagram changes:

- **ACT 5:** completion now comes before the Broken/Lost decision. Removed the earlier unresolved-loss route that kept borrowing Ongoing. The separate clearance action refers to Process 6.3 and identifies the responsible student. Completed usage remains Process 6.2.
- **ACT 6:** the clearance branch explicitly checks a Broken/Lost record and distinguishes Open clearance from settlement. A note states that borrowing stays Completed.
- **Diagram Page 2:** both laboratory return paths now explicitly set Completed before the broken/lost decision; the clearance action states Open Until Settled.

SEQ-05 and SEQ-06 already describe Completed borrowing followed by separate student clearance, so their clearance messages were preserved. The current source has the same ordering: `src/server/operations/store.ts` validates all issued outcomes, completes the slip/request, and allows Head Laboratory to create clearance for a recorded Broken/Lost item and actual borrower. The 15 October live test demonstrated completion with a broken item before clearance creation. This follow-up did not repeat a live mutation test or claim new coverage.

The paper's Table 9 already completes the reservation when all items are returned or recorded. Table 12 already restricts clearance to broken/lost items and keeps it open until settlement. An optional clarification would explicitly state in both tables that an Open clearance does not keep borrowing Ongoing. The paper was preserved for the user's structural review.

## Feature diagrams retained; stage labels removed — applied

- **SEQ-04:** removed “(Planned)” from the tab, participant and caption; simplified the entry guard; removed the note saying the deployed question/answer flow was unavailable. The actual question/answer steps remain.
- **SEQ-06:** removed “Planned” from the report branch and its guard; removed the report implementation-stage note. The report steps remain.
- **PDF - Deployment:** removed the equivalent “(Proposed)” stage tag from AI Services, while retaining AI Services, the chatbot and report components.

The existing “Proposed Database” ERD title remains: it names the proposed system database, rather than attaching a feature-stage note to the chatbot/report. Historical tabs outside the selected scope were preserved.

Removing diagram labels does not implement the chatbot or report feature. They remain part of the intended system design, and their eventual implementation must be checked separately. The existing paper/backlog statuses were not rewritten to claim completed development.

## Point 5 explained through examples

### Sending a request to the correct teacher

Suppose the selected class shows J. Apduhan as its Faculty member. The intended behavior is that the request appears in that teacher's account. The previous browser test showed that class, but the request instead appeared in Faculty Demo's account.

The prototype currently assigns the same demonstration Faculty account whenever Faculty review is needed. Changing the teacher's name on a diagram would not change where the request goes.

The suggested fix is to connect each class to the correct Faculty account and use that connection when sending the request. With two teachers, a request for Teacher A's class should reach Teacher A; Teacher B should not be able to approve it. A valid Dean route should keep following the paper's existing rules.

This is an implementation task. The paper already describes the intended assigned-Faculty behavior. Fresh inspection confirms the fixed demo reviewer remains in `src/server/requests/store.ts`; no application change was made here.

### Checking the correct date

Suppose today is 16 October. A new reservation for 18 March should be rejected because that day has already passed. The prototype accepted a March request during the October test. Some checks still use 7 March 2026 as the demonstration's “today,” and new submission does not enforce the real future-date requirement.

The fix is to use the current school date consistently for new requests and changes. For example, on 16 October, an out-of-schedule request for 17 October should fail the paper's two-day advance rule, while 18 October meets that date requirement and must still pass room, schedule and stock checks.

**Correction to the previous recommendation:** the current paper states the two-day advance rule for **Out-of-Schedule** requests. It should not automatically be imposed on every reservation type. Scheduled Faculty activities follow their assigned class schedule. Past records should remain viewable even though new past-date reservations are blocked.

The form should explain an invalid date, and the system should also reject it when saving. An invalid reschedule should leave the existing reservation unchanged. Neither the Faculty-routing fix nor the date fix has been applied; the user asked for explanation first.

## Verification and preservation

Six included tabs changed; each carries `*`. The other 44 native page blocks are byte-for-byte unchanged against the latest downloaded original, including the explicitly excluded **ACT 3 - Equipment & Borrowing** and the user's newer **ACT 3 - Manage Approvals - C** edit. All DFD and ERD page blocks are unchanged. No data-store split was applied.

Native IDs, parents and attached connector references passed checks. All 22 selected tabs have no Planned labels. The six edited pages were exported to PNG and SVG with the official draw.io renderer and visually checked; text placement and note/connector spacing were corrected before saving.

Drive retained the original ID/title. Saved modification time: `2026-10-15T17:11:44.448Z` UTC. Downloaded readback exactly matched the validated file, SHA-256 `b583d7b92c725847a9f3273829f20b1a3ca2f5982a87ec426337e206d2689dbf`.

Generated/native artifacts and scripts remain outside the repository. Only authored review notes are committed for this follow-up.
