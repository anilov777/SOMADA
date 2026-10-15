# Selected diagram follow-up — 16 October 2026

Later follow-up: the confirmed clearance ordering is now applied, and chatbot/report stage labels have been removed from the included diagrams at the user's request. The reservation/approval store split remains a proposal. See [the newer review](clearance-and-reservation-records-review.md), which also corrects the date recommendation: the paper's two-day advance rule applies to Out-of-Schedule requests.

Updated the [original draw.io file](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view) following the user's five responses to the [sequence/activity/prototype review](sequence-alignment-review.md). The user's latest instruction excludes **ACT 3 - Equipment & Borrowing**. That page remains exactly as it was, including its historical forecasting branch.

This update changes diagrams only. The paper, revised copies, source sequence file and application code were not edited. The explanations below use the deployed tests recorded on 15 October and a fresh source-code inspection; no additional live test is claimed for this follow-up.

## 1. Role selection and simple wording — applied

ACT 1 now shows: Open Login page → Choose a Role → Enter Login Details → Check Login Details, Selected Role and Account Status → Login Allowed?

The Allowed path signs the user in with allowed access and opens the role dashboard. The Not Allowed path shows the login error and keeps the user signed out. This represents the role, Login Details and active-account checks already present in SEQ-01 and the prototype. The input still identifies ID / NU Email and Password.

The original file contained a newer ACT 1 than the first snapshot. The update was reapplied to that newer page; its account-setup note and all ten note text/shape elements were preserved. Existing action sizes, decision shape, fonts, connectors and spacing conventions were reused. The added step increases the page height to keep the connectors clear.

## 2. Borrowing completion and student clearance — explanation and recommendation

**Keep both features, with separate statuses.** A borrowing record answers whether every issued item has an outcome. A student clearance records the responsibility for a broken or lost item and its settlement.

For example, five issued items recorded as three working returns, one broken and one lost account for all five items. The current prototype marks the borrowing slip and request **Completed** and records usage. Head Laboratory can then create an **Open** clearance for the accountable borrower. The clearance stays Open until Head Laboratory records a verified **Cleared** or **Replaced** outcome. A Completed borrowing record therefore does not imply that the student has been cleared.

Only working returns increase available stock. A clearance settlement does not automatically add a replacement item to inventory. Reusable Equipment cannot be marked Consumed; appropriate consumable items can be.

ACT 5 currently places a broken/lost check before completion and can keep the borrowing record Ongoing until clearance. It also identifies clearance as Process 5.3. The recommended correction is:

1. Check that the recorded quantities and item types are correct. If anything is missing or invalid, show what needs correction, save no changes and leave the slip Ongoing.
2. If all issued quantities have outcomes, save the return, restore only working-item stock and mark the borrowing record Completed. Record completed usage through Process 6.2.
3. Handle broken/lost responsibility separately through **Process 6.3 — Process Clearance**, as shown in ACT 6 and SEQ-06. Process 5.3 is item issue and borrowing-slip creation.

The old clearance-before-completion condition should be replaced, while keeping return completion and student clearance. **This return/clearance correction has not been applied**: the user asked for an explanation first. All 70 native nodes identified as the return/clearance flow, including their labels and connectors, were verified unchanged during forecasting removal.

## 3. Forecasting removal — applied to the selected scope

The 22 included tabs are:

- Copy of USECASE
- Context Diagram (LEVEL 0)
- LEVEL 1 DFD - 6 Major Process
- LEVEL 2 DFD
- Swimlane Diagram Page 1
- Diagram Page 2
- ACT 1 - LOGIN
- ACT 2 - Manage Account
- ACT 3 - Manage Reservations - A
- ACT 3 - Check Availability - B
- ACT 3 - Manage Approvals - C
- ACT 4 - Answer Laboratory Questions
- ACT 5 - Manage Equipment and Borrowing
- ACT 6 - Manage Laboratory Administration and Reporting
- PDF - Deployment
- MAIN - ERD - Proposed Database
- SEQ-01 through SEQ-06

Existing `*` markers are retained. Newly changed tabs receive one `*` marker.

| Changed tab | Applied change |
| --- | --- |
| Copy of USECASE * | Removed the inventory-forecast use case and its association. |
| LEVEL 1 DFD - 6 Major Process * | Removed the forecast request/result arrows and their labels. |
| LEVEL 2 DFD * | Removed forecast-only inputs, connecting flows and Processes 5.6–5.8. Processes 5.1–5.5 and shared data stores remain. |
| Swimlane Diagram Page 1 * | Replaced “Manage inventory; review stock needs” with “Manage Inventory; Check Current Stock.” |
| ACT 1 - LOGIN * | Added role selection and the related wording described above. |
| ACT 5 - Manage Equipment and Borrowing * | Removed the forecast choice, input/history checks, estimate, display/review and unavailable-history paths; connected the disposal choice directly to the existing no-operation outcome. |
| PDF - Deployment * | Removed the forecast component and its description. |

The other 15 included tabs contained no forecasting to remove and were preserved. Current inventory, available quantities and stock checks remain. The six imported sequences already excluded forecasting and remain unchanged. Historical tabs outside the selected scope, including the explicitly excluded equipment activity, were preserved.

## 4. Where the planned features appear

The planned features identified in the prior review are **Answer Laboratory Questions** and **End-Term Report/export**. They were not available as active deployed workflows during the recorded tests. Regular schedule management, student clearance and completed-usage viewing are implemented and should remain distinguished from the planned report/export branch.

| Selected diagram | Planned part shown |
| --- | --- |
| Copy of USECASE * | Ask Laboratory Questions; Generate End-Term Report. |
| Context Diagram (LEVEL 0) * | Laboratory Question/Answer flows; Report Request/End-Term Report flows. |
| LEVEL 1 DFD - 6 Major Process * | Process 4 and its question/answer records; the report request/result in Process 6. |
| LEVEL 2 DFD * | Processes 4.1–4.4 for laboratory questions; Processes 6.4–6.5 for report figures and end-term report. |
| Swimlane Diagram Page 1 * | Class Representative and Faculty “Ask chatbot; read answer” paths. |
| Diagram Page 2 | Prepare end-term report. |
| ACT 4 - Answer Laboratory Questions | The laboratory-question activity as a whole. |
| ACT 6 - Manage Laboratory Administration and Reporting | The report calculation/display/export path. |
| PDF - Deployment * | Laboratory Questions component, AI Services (Proposed), D8/D9 supporting records, and the End-Term Report portion of the combined Usage Logs / End-Term Report component. |
| SEQ-04 - Answer Laboratory Questions (Planned) * | The whole sequence, already explicitly marked Planned. |
| SEQ-06 - Laboratory Administration and Reporting * | Only the end-term report branch, already explicitly marked Planned. |

The other diagrams above do not consistently label these features Planned. Suggested labels are **Answer Laboratory Questions (Planned)** and **End-Term Report (Planned)**, placed on the relevant feature or branch rather than on an entire administration diagram. No additional planned-feature labels were applied in this follow-up, because the user asked which diagrams contain them.

Separately, **MAIN - ERD - Proposed Database** describes the proposed permanent database. The deployment diagram also shows a PostgreSQL database server. Current prototype records are kept temporarily in server memory, so these database designs should not be presented as evidence of an already deployed permanent database.

## 5. Faculty assignment and reservation dates — explanation and suggestions

### Faculty review

The selected class can display one Faculty member while its request is sent to the fixed Faculty Demo account. The 15 October browser test displayed J. Apduhan but the actual reviewer was Faculty Demo. Fresh inspection of `src/server/requests/store.ts` confirms that Faculty-routed requests still receive the fixed demo reviewer identifiers.

Recommendation: associate each selectable class with its actual managed Faculty account and use that assignment when sending the review. Check that the Faculty account is active and allowed to review that class. Keep the intended Faculty/Dean routing and prevent a second final decision. Test two different Faculty assignments and verify that each Faculty sees and decides only the correct requests.

Until that code changes, the sequences' demo-reviewer note describes a real implementation limitation. Renaming diagram participants would not correct the routing behavior.

### Reservation dates

The recorded deployed API test accepted a March 18 request even though testing took place in October. New-request submission does not enforce the paper's future-date/two-day advance rule. Cancellation and rescheduling compare against the fixed March 7 demo reference, rather than the current date; this remains in the current source.

Recommendation: use the current Philippine school date and enforce the paper's two-day advance rule in both the form and server checks for new or rescheduled reservations. Use the current date when deciding whether an existing unissued request can be changed or cancelled. Keep historical records available for viewing. Test past dates, today, tomorrow and the exact allowed two-day boundary, together with schedule/room/stock conflicts. Invalid changes must preserve the original request.

**Neither application fix was applied in this follow-up.** The user requested an explanation and suggestions first. Existing sequence notes continue to disclose these gaps.

## Saved result and verification

- Original Drive file ID and title retained; modification time `2026-10-15T16:26:43.836Z` (UTC).
- 50 tabs total; 7 changed; all other 43 native page blocks preserved byte for byte.
- The excluded ACT 3 - Equipment & Borrowing page is unchanged.
- All 22 selected tabs are free of forecasting labels and forecasting metadata.
- Native IDs, parents and attached connector references passed checks with no duplicate IDs or dangling references.
- All seven changed tabs were exported with the official draw.io renderer to PNG and SVG. The PNG layouts were visually checked.
- The saved Drive file was downloaded again and matched the checked local file byte for byte: SHA-256 `3d75c5feb213cd99310677e602a934124de840bf68f848b73865c6c1bab2d284`.

Native snapshots, transformation scripts, rendered images and detailed validation records remain outside the repository. This authored review note is the only project-file change.
