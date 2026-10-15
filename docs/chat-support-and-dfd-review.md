# Chat Support and DFD review — 16 October 2026

Reviewed the latest [original diagrams](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view) and [paper](https://docs.google.com/document/d/1AalYOjsPALT3G3tkfTnSfFPN73blXq5LMducYvncy14/edit). The user then updated Level 2's Chat Support flow during the review; a fresh download was used before editing. The confirmed scope excludes the older **ACT 3 - Equipment & Borrowing** page.

Applied the requested Level 2 Reservation/Approval split and added a separate Level 1 layout experiment. Other wording and feature changes below are flagged for review, not silently applied. The Google Doc, application code and all other existing diagram tabs were preserved.

The current Level 1 layout prioritizes visible, unobstructed connectors and efficient spacing. Each actor and store appears once. Routes use clear gaps between boxes and a few outer paths where those relieve congestion. The wider audit findings reflect the earlier review; later user edits and removal of older tabs were preserved during the layout refinement, not independently re-audited.

## Applied: Level 2 data stores

Level 2 now follows the store numbers in the user's new Level 1:

| Code | Store |
| --- | --- |
| D1 | User Accounts |
| D2 | Reservation Records |
| D3 | Approval Records |
| D4 | Laboratory Schedule |
| D5 | Chat History |
| D6 | Equipment Inventory |
| D7 | Borrowing Slip Records |
| D8 | Disposal Records |
| D9 | Laboratory Usage Logs |
| D10 | Clearance Records |

In Process 3, the decision saved by **3.3 — Send for Review and Save Decision** now goes to Approval Records. The reservation details remain in Reservation Records. **3.4 — Update Reservation Status** writes the reservation status to Reservation Records, using the reviewer/decision details from the preceding step. Approval Details can be read from Approval Records for the review checks. This avoids saving the same final reservation status twice in the two steps.

Process 5 has its own repeated Approval Records symbol and reads the Approval Decision separately from Reservation Details. This matches the user's Level 1, which shows both reads before laboratory borrowing. Process 6's repeated D2 now refers only to Reservation Records; its completed-reservation data was not moved into Approval Records. Other repeated store numbers were aligned to the table above to prevent D3 from meaning both approvals and schedules.

The user's new Chat Support process uses D5 already. During the initial store split, all **101 native cells** belonging to that new process were preserved exactly, including its messages, staff roles, handling flows and store. The later layout correction preserved the entire latest Level 2 page.

## Applied: new Level 1 layout tab

Refined **LEVEL 1 DFD - Reference Layout \*** in place within the user's current tab order. The existing **LEVEL 1 DFD - 6 Major Process \*** is preserved for comparison.

The corrected tab follows the reference's three columns: system users at the left, six processes in the middle and records at the right. Each of the **six actors, six processes and ten stores appears once**. Full role names are used in the actor boxes. The repeated actors/stores and the note explaining those repeated boxes have been removed.

The tab preserves the existing **59 semantic flows, labels, arrow directions and native endpoint references**. No native cell, connector, actor or store was added or removed. Ten actor links and eleven store links use short local paths. Twenty-two actor links and seven store links use gaps between the columns. Nine links use outer paths: the six Login Details arrows and three Head Laboratory account/reservation arrows. Routes were chosen for visibility rather than forcing every arrow outside or into the same corridor.

All segments are horizontal or vertical. Small bridges distinguish perpendicular crossings. No arrow passes through a box, shares an overlapping segment with another arrow, or crosses another flow's label. Overlapping extents of parallel arrows remain at least 12 units apart. Labels occupy clear horizontal sections beside the processes or stores they describe.

The stores are distributed more evenly down the right side. Login and Manage Accounts are closer together, and subsequent process groups use the space needed by their labels. Upward and downward arrows use separate top and bottom connections at the actors. The open areas between the staff boxes now hold these bends instead of concentrating them beside the boxes. Dean and Head Laboratory moved slightly down to give those connections room. The page is **2440 × 2070**, with every route inside its printable bounds. Text sizes remain unchanged. The Faculty box is taller to separate its seven existing connection points. Process numbers, rounded process shapes, user rectangles, open-sided store symbols and black/white styling remain consistent, and all native objects are editable.

Route ordering was optimized after separating the actor connections. Perpendicular crossings fell from **248 to 118 overall**, including **210 to 80 beside the actors**. Crossings between arrows belonging to the same actor fell from **68 to zero**. The store-side count remains 38. These counts compare the preceding saved layout with this revision; the arrows themselves were not merged or removed. The remaining inner actor lanes are 28 units apart, using the clear horizontal space more effectively.

The current Level 1's underlying flow identifiers still contain older process/store numbers. Those internal identifiers are not the displayed store codes; visible node names and arrow endpoints were used to construct the comparison layout. The layout does not introduce extra system functions or attempt to repair every existing Level 1 information-flow omission listed below.

## Review of the user's new Level 2 Chat Support process

The new process has the right overall direction:

- 4.1 — Check and Save Message.
- 4.2 — Set Who Handles the Chat.
- 4.3 — Check and Save Reply.
- Class Representative, Faculty, Physics Laboratory Staff, Circuits Laboratory Staff and Head Laboratory are included.
- Chat messages, replies and the person handling the conversation are stored in D5 — Chat History.
- Laboratory Staff can send Handle / Pass Chat Details; Head Laboratory can send Handle Chat Details.

Remaining checks against Table 6 — Ask Laboratory Questions:

| Finding | Suggested correction, not applied |
| --- | --- |
| The paper allows opening an existing conversation and viewing previous messages. The displayed D5 read is Current Chat Handler; no read returns the conversation's previous messages. | Add **Conversation Request** and **Previous Messages** flows through the appropriate process. Return the history only to users allowed to view that conversation. |
| The paper requires laboratory selection before sending. “Chat Message” does not explicitly identify the chosen laboratory or conversation. | Define **Chat Message Details** as the message, selected laboratory and conversation. Keep **Check and Save Message** responsible for checking the chosen laboratory and nonempty text. A data-description note can supply the detail without crowding arrows. |
| “Set Who Handles the Chat” identifies the responsibility, but the one-person rule needs to be stated clearly. | Record the current person handling the chat. Reject another person's reply while the chat is being handled. When Staff passes it to Head Laboratory, update who can reply. |
| The staff-facing output is “Laboratory Message,” while requester input is “Chat Message.” | Suggested consistent wording: **Chat Message** for the message; **Chat Reply** for a reply; **Chat Handling Details** for Handle Chat or Pass Chat. |

These are review findings. The manually revised process was not rebuilt or relabeled during the store split.

## Forecasting check

No forecasting wording was found in the extracted current paper text, including the previously affected backlog, event table, inventory use case and gap analysis. Searches also covered prediction, restocking and next-month references. No forecasting appears in the 22 selected active tabs or the added layout tab.

Forecasting remains in these **eight older or excluded tabs**, which were left untouched:

1. ACT 3 - Equipment & Borrowing — explicitly excluded by the user.
2. Sequence Diagram 4.
3. Deployment Diagram *.
4. PDF - Overall Swimlane *.
5. Sequence 4.0 Manage Equipment and Borrowing - Overall Split.
6. Overall Swimlane - Part 1 *.
7. Updated Sequence 4 - Manage Equipment and Borrowing.
8. DFD Level 2 - Process 5.0.

The paper check covers extracted text. Embedded figure images were not independently searched for text; current native draw.io definitions were used for the diagram review.

## Remaining Chat Support mismatches in active diagrams

| Diagram | Finding | Suggested change, not applied |
| --- | --- | --- |
| Copy of USECASE * | Ask Laboratory Questions is connected only to Class Representative and Faculty. Table 6 also has both Laboratory Staff roles and Head Laboratory. | Add the three staff/Head associations to that use case. |
| Context Diagram (LEVEL 0) * | The requester question/answer flows remain, but the new staff/Head chat-handling input and message output are not shown. | Include the staff replies/handling details and messages for the selected laboratory, matching Level 1's external flows. |
| Swimlane Diagram Page 1 * | “Ask chatbot; read answer” remains for requesters. Staff handling, replying and passing the chat to Head Laboratory are not represented. | Follow the new human Chat Support steps. Replace the phrase with **Send Chat Message; Read Reply**, and add the staff responsibilities. |
| ACT 4 - Answer Laboratory Questions | Still receives questions through a chatbot and prepares automated answers/explanations from records. | Redesign for laboratory selection, message checks, Handle Chat, the one-person rule, staff replies, transfer to Head Laboratory and previous messages. A text-only rename would not fix the flow. |
| SEQ-04 - Answer Laboratory Questions * | The participant remains Laboratory chatbot. Calls read approved information/current stock and prepare automated answers. | Use requester, Laboratory Staff, Head Laboratory, system and conversation records. Show manual reply/handling and transfer, with saved conversation history. |
| PDF - Deployment * | Still shows AI Services, AI Runtime, Laboratory Q&A Chatbot and Knowledge Base. It also retains the previous combined Reservation/Approval entry and older store numbering. | Replace the chatbot components with Chat Support in the application and conversation/message records. Remove the obsolete Knowledge Base dependency and align its store list with D1–D10. |
| MAIN - ERD - Proposed Database * | No conversation or message tables are present, although D5 now stores messages and the current chat handler. | Add records for conversations and messages, including the selected laboratory, requester, person handling the chat, sender, message text and time. Staff transfer updates who handles the conversation. Review the relationships before drawing them. |

The older sequence/deployment variants also contain chatbot or Knowledge Base terms. They were not treated as current active designs or edited.

## Other information-flow checks

The new layout deliberately keeps the current Level 1 flow set. These omissions need a separate logic review:

- **Login has inputs but no displayed result output.** It reads account data and Login Details, but should also show the login result/allowed access sent to the user. The account-details handover in Level 2's Process 1.3 is also not represented in Level 1; account creation and manual delivery should have a consistent process owner across the diagrams.
- **Process 5 lacks some reads shown in Level 2.** Level 2 checks available inventory and reads an existing borrowing slip during returns. Those record reads should also appear at the parent level.
- **Process 6 has report/record outputs but lacks the corresponding record reads shown in Level 2.** Completed reservations, borrowing outcomes, clearance and usage records supply the administration/reporting steps. Show the needed inputs in Level 1 so the report has a visible source.
- **The Context Diagram does not yet include Level 1's new staff/Head Chat Support flows.** Its external information should agree with Level 1.

These findings concern the existing model, not connector positioning. The layout experiment preserves them for a fair comparison and does not claim the entire DFD set is fully balanced.

## Paper findings and proposed wording — not applied

| Location | Current issue | Suggested wording or correction |
| --- | --- | --- |
| Introduction | The system is still described as having “AI features.” | Remove that phrase or describe **Chat Support** if no other AI feature remains. |
| 1.3.1 Scope | The login-role list omits Dean. Chat Support is absent from the scope bullets. | Include **Dean**; add the selected-laboratory Chat Support feature and its requester/staff/Head permissions. |
| Table 1, backlog item 09 | Still requests a Q&A chatbot and automatic answers from approved records. | **Send laboratory questions through Chat Support and view replies and previous messages.** Include staff handling, the one-person rule and transfer to Head Laboratory in acceptance checks or a separate staff story. |
| Table 2, laboratory-chat event | Destination lists the selected Laboratory Staff but omits Head Laboratory. | Add **Head Laboratory**, since Table 6 lets Head Laboratory view chats from both laboratories. |
| Table 2, request-review event | Destination still lists only Reservation Records and Requester Dashboard after the decision is saved. | Add **Approval Records** and distinguish saving the decision from updating reservation status. |
| Table 6, Use Case Name | “Ask Laboratory Question” is singular while the caption/use case is plural. | **Ask Laboratory Questions**. |
| Table 6, Preconditions | “The request is signed in.” | **The requester is signed in.** |
| Table 6, Postconditions | The one-person chat-handling condition is repeated. | Retain it once. Keep the message visibility and reply-saving conditions separately. |
| Table 6, System column | Mostly repeats the Exceptions list instead of describing normal system responses to the Actor steps. | Show opening the selected conversation/history, checking/saving messages, showing them to the allowed staff/Head, setting the person handling the chat, saving replies and updating that person after transfer. Keep failure cases under Exceptions. |
| Table 7, Manage Reservation Requests — Actors | Contains names of use cases instead of the people performing them. | **Head Laboratory, Physics Laboratory Staff, Circuits Laboratory Staff.** Move Reserve Laboratory, Review and Approve Requests, and Manage Equipment Borrowing and Returns into Related Use Cases. |
| Table 23, gap 15 | Still proposes a Q&A chatbot and answers outside office hours. | **Provide Chat Support for Class Representatives and Faculty to contact the selected laboratory. Laboratory Staff or Head Laboratory replies, and previous messages remain available.** Human replies should not be described as guaranteed automatic/out-of-hours answers. |
| Methodology | “Each sprints adds…” | **Each sprint adds…** |
| Methodology / backlog | Alternates between Sprint and Development Cycle. | Choose one term consistently; **Sprint** already appears in the methodology and backlog column. |
| 2.3.2 DFD Level 2 introduction | “five Level 1 processes,” but there are six numbered processes and six corresponding figure captions. | **Figures 5 to 10 show the steps within the six Level 1 processes.** |
| 2.3.3 / 2.3.4 figure captions | Figure 10 is reused for the ERD. Figure 15 is repeated; the Equipment & Borrowing caption says Manage Approvals. | Number figures consecutively, correct the Equipment & Borrowing caption and update the contents/list of figures. |

The intentional statement that reports do not produce AI-written insights is a limitation; it does not itself reintroduce a chatbot feature. A daily team progress check in the methodology describes team practice, not the removed Daily Tasks system module.

## Terminology to standardize next

| Existing diagram wording | Suggested plain wording |
| --- | --- |
| Class Rep. | Class Representative |
| Physics Staff / Physics Lab Staff | Physics Laboratory Staff |
| Circuits Staff / Circuits Lab Staff | Circuits Laboratory Staff |
| Head Lab | Head Laboratory |
| Assigned-Lab Request Query | Request to View Assigned-Laboratory Requests |
| Reservation List Query | Request to View Reservation Requests |
| Account Data | Account Details |
| Existing Reservation Data | Existing Reservation Details |
| Item Availability Data | Available Item Details |
| Inventory Transaction | Inventory Change |
| Laboratory Message / Laboratory Reply | Chat Message / Chat Reply |

The new comparison layout keeps the current flow labels so the layout change can be judged separately. Its role boxes use the full names already defined in the paper and original node metadata. No global terminology replacement was applied to the paper or other diagrams.

## Verification and saved result

The user reorganized the original file and removed 27 older pages while the refinement was in progress. A fresh download was used to preserve that cleanup. The file now has **24 tabs**. Only **LEVEL 1 DFD - Reference Layout \*** changed; all **23 other current pages** are byte-for-byte preserved, including the newer Diagram Page 2 and ACT 5 edits. The latest Level 1 layout still had the same 59 flows and 22 semantic nodes before the replacement.

The refined page was exported to PNG and SVG with the official draw.io renderer and inspected as a full diagram and at full-size detail around the staff and Head Laboratory connections. Checks confirm 22 unique semantic nodes, 59 unchanged flows, exactly the same native cell IDs, unchanged text sizes and attached arrow endpoints, no diagonal segments, no arrow intersections with box interiors, no overlapping parallel segments and no overlapping or crossed flow labels. A separate clearance check found no parallel flow segments closer than 12 units where their extents overlap. Crossing counts were calculated from the native horizontal and vertical route segments.

The saved original was downloaded again and matched the checked local file byte for byte. Modification time: `2026-10-15T22:30:19.337Z` UTC. SHA-256: `5c7e461bbaf363c5b66546169ef89f1fff19427c533884f955eb0e77204811a5`.

This was a paper/diagram review, not a new deployed prototype test. No claim is made that staff Chat Support is already implemented. Generated diagrams, scripts, snapshots and renders remain outside the repository; only this authored review is committed.
