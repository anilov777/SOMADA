# Cross-scan audit — existing SOMADA diagrams and documentation

Sources scanned in full: Context Diagram (`Somada Level 0 (4)`), Level 1 DFD
(`SOMADA_DFD_Level1_v2 (7)`), Use Case Diagram (`Use Case Daigram (7)`), all ten Level 2
process diagrams, the combined Level 2 sheet (`SOMADA_DFD_Level2_v2 (12)`), and
*SOMADA Paper - MSYADD1 (restructured 2026-08-07)* Sections I to VI including all
thirty tables and the thirty-seven figure descriptions.

The paper sets its own acceptance criterion in Section IV, Testing Phase: *"every user
story is represented in at least one model and no prototype screen contradicts a
documented process."* The findings below are measured against that sentence.

---

## A. Contradictions between models — RESOLVED 2026-08-10

A1 to A4 are closed. The ERD carries the model side; the eight paper edits listed
in `paper-inserts.md` section C were applied to the live document on 10 August, with
*BACKUP SOMADA Paper - pre-A-C-edits 2026-08-10* taken beforehand.

### A1. Group members are captured in two different places

| Source | Says |
| --- | --- |
| Section 1.5.1 | "The request records the members of the group taking the session" |
| Table 14, actor step 5 | "Requester records the group members and submits the form" |
| Context Diagram | `Group Member ID` flows **from the Laboratory Head** into the system |
| Level 1, Process 3.0 | `Group Member ID` enters **Process 3.0 Issue Equipment** |
| Level 2, Process 3.3 | "Fill Out Borrower Details" is fed by `Group Member ID` from the Laboratory Head |
| Table 18, Preconditions | "A **borrowing record** identifies the group members for the session" |
| Table 18, system step 1 | "System displays the group members recorded **on the borrowing record**" |
| Process 1.0 (all nine sub-processes) | No group-member step exists at filing |
| Service Request Form 1 to 5 | No group-member field exists on any step |

Four sources put group members on the borrowing record; two put them on the request;
the prototype has them nowhere. **The ERD resolves this by modelling both**, because
they are genuinely different facts: `REQUEST_GROUP_MEMBER` is the group *declared* days
ahead at filing, `BORROWING_GROUP_MEMBER` is the group *confirmed* by the head at release.
Clearance is raised along the confirmed group, which is what Table 18 requires.

If the panel asks why two, the answer is one sentence: the students who file are not
always the students who attend, and accountability must attach to who was actually there.

### A2. "Session" means two different things

Process 10.3 establishes a **login session** and the Context Diagram shows `Session`
flowing to the Laboratory Head. The occurrence entity needed for whole-term requests is a
**laboratory session**. The ERD entity is therefore named `LAB_SESSION`, not `SESSION`.
Do not rename it back.

### A3. Return is enabled by the wrong status — RESOLVED

Figure 26 states a process-return button "will appear whenever a record is marked as
**completed**." Table 17 makes processing the return the thing that *sets* Completed, from
a precondition of Ongoing. Figure 26 now reads: "a process return button will appear once the session has taken place, while the borrowing record is still Ongoing. Processing the return is what sets the request to Completed."

### A4. The laboratory logs are both hand-entered and derived — RESOLVED

Decision: **derived, with a manual-adjustment path.** `LAB_USAGE_LOG` rows are
generated from `LAB_SESSION` and `BORROWING_ITEM` when a session closes, which is what
Gap 05 and Figures 21 and 22 describe. Processes 6.3 and 6.4 are retained but relabelled
as the manual-adjustment path for laboratory activity that involved no borrowing
transaction; those rows carry `entry_source = Manual` and a null `lab_session_id`.

**Action outstanding on Process 6.0:** relabel 6.3 and 6.4 to "Record Circuits Lab Log
(Manual Adjustment)" and "Record Physics Lab Log (Manual Adjustment)", and add a
derived write to D8/D9 from Process 3.8 where the return is reconciled.

---

## B. Defects inside the existing DFDs

**B1. Process 5.0 does not support edit, remove or search.** It has only 5.1 Register New
Equipment, 5.2 Update Physics & Circuit Stock, 5.3 Raise Low Stock Alert. Backlog 01,
Section 1.5.3 and Table 20 all require add, edit, remove and search, and the Use Case
Diagram carries Edit Equipment, Delete Equipment and Search & Filter Inventory as separate
bubbles. Add 5.4 Edit Equipment Record, 5.5 Remove Equipment Record, 5.6 Search and Filter
Catalogue. *This is the most likely single question on the DFDs.*

**B2. Process 8.0 never touches the inventory.** Sub-processes 8.1 to 8.4 write only D7 and
D11. Table 19's postcondition is "the inventory is reduced by the disposed quantity" and
Objective 6 says the log is "linked to the inventory records." Add a `stock deduction`
flow from 8.3 to D5.

**B3. Process 8.0 has no classification step.** Table 19 makes general/hazardous
classification mandatory before saving. No sub-process performs it. Add 8.3a Classify
Waste (General / Hazardous) ahead of the D11 write.

**B4. Process 7.6 produces nothing.** "Generate AI Insight Summary" has an inbound flow and
no outbound flow. A process with no output is invalid. Route its output to the Laboratory
Head as `AI Insight Summary`, alongside the existing `Dashboard Metrics`.

**B5. Process 4.6 issues a clearance to a student who is not on the diagram.** "Issue
Clearance to Student" has no destination; the only external entity in Process 4.0 is the
Laboratory Head. Add STUDENT as an external entity and terminate 4.6 on it.

**B6. `Returned Quantity` is wired to the Dean on the Context Diagram.** The Dean's only
interaction is receiving the approval email and returning a confirmation. Returned quantity
comes from the Laboratory Head, and already appears on that side of the same diagram.
Delete the Dean flow.

**B7. Sub-processes are chained where they are independent.** In Process 5.0 a `new item
record` flows into "Update Physics & Circuit Stock" and an `updated quantity` into "Raise
Low Stock Alert". In Process 6.0 a `schedule entry` flows into "Record Broken, Loss,
Consumed Items", then a `loss entry` into "Record Circuits Lab Log", then into Physics,
then into Daily Task. Registering an item does not cause a stock update; recording the term
schedule does not cause a loss entry. These five sub-processes are independent and should
each be driven from the Laboratory Head, not from each other.

**B8. D7 is written by two processes.** Process 3.9 classifies unreturned items into the
Broken, Loss and Consumed log, and Process 6.2 records broken, loss and consumed items
again. Decide which owns the write. Recommendation: 3.9 owns it as part of return
processing; 6.2 becomes a manual-adjustment path or is removed.

**B9. The combined Level 2 sheet is stale.** `SOMADA_DFD_Level2_v2 (12).png` shows Process
5.0 with sub-processes numbered 5.3, 5.2, 5.3 — a duplicate. The standalone
`Process 5.0 v2` is correct. Either regenerate the combined sheet or do not present it.

**B10. Process 1.0 has no chemicals or reagents step,** although Service Request Form 3
carries a Chemicals and Reagents write-in. See C2.

**B11. Process 9.3 reads "D1-D8"** as its live record range, which excludes D9 Circuits
Laboratory Logs while including D8 Physics. If the assistant answers on Circuits stock — and
Level 1 shows `Circuit Stock Data` flowing into Process 9.0 — the range should read D1-D9.

---

## C. Documentation gaps

**C1. Section IV does not list the activity diagram as a deliverable. APPLIED.** It enumerates "the
event tables, the gap analysis, the use case diagrams and their full descriptions, the
context diagram, the data flow diagrams at levels 1 and 2, and the entity-relationship
diagram." Presenting a model the methodology never promised invites the question of why it
appeared. Add "and the activity diagrams" to that sentence.

**C2. Chemicals and reagents are scoped in Section 5.2 but not in Section 1.5. APPLIED to Section 1.5.3. Still requires B10 on Process 1.0 — see below.** Figure 31
already justifies the design: *"because chemicals are not carried in the laboratory's
standing inventory it accepts a free-text description, quantity and unit rather than a
selection from the catalogue."* That is a complete answer — the ERD keeps
`REQUEST_CHEMICAL` as a free-text child of the request. What is missing is one clause in
Section 1.5.3 so the scope statement and the prototype agree.

**C3. The status vocabulary is inconsistent in three places. APPLIED.** Section 1.5.1, Table 12 and
Table 22 all read "Pending, Ongoing, Approved or Completed" — wrong order, and Declined is
omitted although Table 15 sets it. Figure 33 adds a sixth label, "Pending Professor
Signature". Fixed to: Pending, Approved, Declined, Ongoing, Completed. Cancelled was considered and dropped — no section, table or screen supports it.

**C4. Per-unit identifiers are correctly absent.** Section IV records that "per-unit item
identifiers [were replaced] with quantity-based tracking." The ERD has no `ITEM_UNIT`
entity and no serial number, deliberately. If the panel asks how an individual multimeter
is traced, that sentence is the answer.
