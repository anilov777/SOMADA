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

### A4. The laboratory logs are both hand-entered and derived — SUPERSEDED 2026-08-10

**Final decision: D8 and D9 are fully generated. Manual entry is eliminated.** This replaces
the earlier "derived with a manual-adjustment path" answer and it also replaces the advice to
add a Process 3.0 to D8/D9 flow. Do not draw that flow.

**Why not Process 3.0.** A facility-use-only session issues no equipment and therefore never
enters Process 3.0 — no 3.5, no 3.7, no 3.8. A derived write hanging off 3.8 would produce no
entry for those sessions, and Table 25 requires the end-term report to compile "laboratory
facility usage per faculty member." The generation must be driven by the session, not by the
return.

**Where it goes.** Process 6.0 already owns D8 and D9 on Level 1, so the generation stays
there and **Level 1 does not change at all.** Inside Process 6.0:

| Sub-process | Change |
| --- | --- |
| 6.3 Record Circuits Lab Log | Replace both with a single **6.3 Generate Laboratory Usage Entry** |
| 6.4 Record Physics Lab Logs | — merged into 6.3, routed to D8 or D9 by room |
| 6.5 Record Daily Task Log | Renumber to 6.4 |

New 6.3 is triggered by the system, not by the Laboratory Head, so it takes **no input flow
from an external entity**. That is already precedented in your own models: Process 7.5
Generate AI Demand Forecast runs on a scheduled recalculation with no head input.

**Sources — and the one rule that matters.** The team's working assumption was that the logs
would be *"kinukuha from reservation records"*. That assumption is wrong and was correctly
rejected in review. A reservation always shows the requested quantity intact, so a log derived
from it reports every session as though nothing was used. Two cases break it:

- items listed on the reservation that were consumed, broken or never returned; and
- items consumed that were **never on the reservation at all** — a group runs short mid-session
  and the head issues more. That consumption exists nowhere in D1.

**No quantity may ever be read from D1.** D1 supplies only the session header. The second case
also sets a requirement on Process 3.0: an extra issuance during a session must be recorded
against the borrowing record, or it is invisible to every downstream figure.

| Store | Supplies | Not used for |
| --- | --- | --- |
| D1 Reservation Records | Session header: date, room, subject, professor, usage type. Establishes that a facility-only session happened at all | Any quantity |
| D2 Borrowing Records | Quantity issued and quantity returned, per item | — |
| D7 Broken, Loss & Consumed | Quantity consumed, broken and lost, per item | — |
| D5 Equipment Inventory | Item name, description, unit and item type, for the particulars column | Any quantity |

**D6 and D11 are not sources.** D6 Laboratory Schedule records what was booked, not what
happened — a scheduled block nobody used must not produce a usage entry, and D1 already
carries the session's date and room. D11 Waste Disposal is a separate end-of-life event that
Table 25 reports as its own section; feeding it into D8/D9 would double-count it against
laboratory usage.

**Timing is what answers the objection.** The entry is generated when the session reaches its
terminal state — after return reconciliation for an equipment session, and on the session date
elapsing for a facility-only one. At that point D2 holds the returned quantities and D7 holds
the consumed, broken and lost classification. Generating at reservation time would produce
exactly the error the head described.

**Column-by-column derivation.** Gap 02 records the current log columns as "date, subject
code, professor, particulars and quantity", and Gap 12 adds "a quantity column and a consumed
column with a type marker". Every one is derivable:

| Log column | Derived from |
| --- | --- |
| Date | D1 session date |
| Subject code | D1 |
| Professor | D1 |
| Particulars | D5 item name, via the D2 line |
| Quantity | D2 quantity issued |
| Consumed | D7 entry of type Consumed for that line |
| Broken / Lost | D7 entries of type Broken / Loss |
| Type marker | D5 item type |

A facility-only session produces one entry with a date, room, subject and professor and no
particulars — which is what Table 25 needs for "laboratory facility usage per faculty member".

**Where a manual 6.2 adjustment goes — and where it does not.** A broken, loss or consumed
entry raised by 6.2 has no borrowing and no session behind it, so it has no date, subject or
professor context. It therefore does **not** produce a usage-log row. D8 and D9 are *usage*
logs: Gap 02 defines their columns as date, subject code, professor, particulars and quantity,
and a loss found at an inventory count is not laboratory usage by anyone.

Such an entry reaches the end-term report directly from D7, which Process 7.3 already reads.
The report has two independent sections with two independent sources:

| Report section | Source |
| --- | --- |
| Usage per faculty, per room, per subject; rankings | D8 / D9 |
| Broken, lost and consumed totals | D7 |

Consequence to state plainly to the laboratory head: **total consumed in the laboratory logs
will not equal total consumed in the Broken, Loss and Consumed screen**, and that is correct
rather than a fault. The logs count consumption arising from sessions; the BLC screen counts
all consumption including losses with no session behind them. Reporting them from one source
would either lose the sessionless entries or attribute them to a session that never happened.

**Ranking is computed, not stored.** The top-five items, laboratory frequency and top
professor usage shown on Figures 17, 21 and 22 are produced by Process 7.0 when the screen is
opened. Nothing in D8 or D9 holds a rank. This is why the figures are always current and why
no process needs to recalculate them on a schedule.

**The honest limitation, and why it argues for automation rather than against it.** If the
head never processes a return, no D7 entry exists and the log will show a quantity issued with
nothing consumed. No system can infer that. What the system can do — and the spreadsheet
cannot — is flag every borrowing record still Ongoing after its session date, so the gap is
visible instead of silently wrong at the end of the term.

**Process 6.0's remaining inputs from LABORATORY HEAD** are then `schedule update` into 6.1,
`loss adjustment` into 6.2, and `daily task entry` into 6.4.

### A5. Consequences of A4 — REVISED, AND THE PAPER EDITS APPLIED 2026-08-10

**Applied to the live document:** all five Table 26 edits, the Table 12 destination fix, the
new Table 12 event row (inserted via `insertTableRow`, 17 rows now), the Table 17
postcondition, the Table 25 precondition, and the Figure 21 "Physics head" correction. Ten
changes, verified with zero stale strings. Backup taken first:
*BACKUP SOMADA Paper - pre-log-automation-edits 2026-08-10*
(`1FPEdlp-HGLsnP23xOueQYhWUhd5lt-gTur4IszJNwvo`).

**Outstanding: the Process 6.0 Level 2 diagram**, listed below, which the team is drawing.

**The use case diagram does not change.** An earlier version of A5 recommended renaming
"Manage Laboratory Logs & Schedule" to "Manage Laboratory Schedule". That is withdrawn. The
name appears as a Related Use Case in Tables 14, 21, 23, 25 and 27, as a bubble in Figure 1,
as the Table 26 title, in the Level 1 process, in the Level 2 process and in the Figure 9
caption — eleven places, for no gain that redefining Table 26's content does not already
deliver. The alternative, splitting out a sixteenth "View Laboratory Logs" use case, costs a
new description table, a renumber of Tables 28 to 30 and a change to §4.1.3's "fifteen use
cases". Neither is worth it inside a one-week window.

"Manage" covers both what remains: the head maintains the schedule and reviews the generated
logs. Only the content of Table 26 changes.

**Level 1 DOES change — correction.** Process 6.0 already writes D8 and D9 and continues to,
but the new 6.3 must *read* D1, D2 and D5, which Process 6.0 does not currently touch at
Level 1. Add three read flows to Process 6.0 on Figure 3:

| Flow | From | To |
| --- | --- | --- |
| `Session Data` | D1 Reservation Records | Process 6.0 |
| `Borrowing Data` | D2 Borrowing Records | Process 6.0 |
| `Item Data` | D5 Equipment Inventory Records | Process 6.0 |

Without these the Level 2 diagram shows 6.3 reading stores its parent never touches, and the
two levels do not balance. An earlier version of this section said Level 1 was unchanged; that
was written before the read set was settled and was wrong.

#### Level 2, Process 6.0

| Sub-process | Change |
| --- | --- |
| 6.1 Maintain Lab Schedule | Keep. Input `schedule update` from LABORATORY HEAD |
| 6.2 Record Broken, Loss, Consumed Items | Relabel "(Manual Adjustment)". Input `loss adjustment` from LABORATORY HEAD |
| 6.3 Record Circuits Lab Log | Replace both with **6.3 Generate Laboratory Usage Entry** |
| 6.4 Record Physics Lab Logs | — merged into the new 6.3 |
| 6.5 Record Daily Task Log | Renumber to **6.4**. Input `daily task entry` from LABORATORY HEAD |

New 6.3 takes **no external-entity input**. Reads: `session header` from D1, `issued and
returned quantity` from D2, `session loss data` from D7, `item particulars` from D5. Writes
D8 and D9, routed by room. Delete the four inter-process flows that currently chain 6.1
through 6.5.

#### Paper — Table 26 only

| Location | Change |
| --- | --- |
| Triggering Event | "The laboratory head records the term schedule **or updates a laboratory log**" — delete the second clause |
| Brief Description | Delete "The head also maintains the Physics and Circuits laboratory logs, which supply the usage figures reported at the end of the term." Replace with: "The Physics and Circuits laboratory logs are generated by the system from completed sessions and their borrowing records; the head reviews them rather than maintaining them." |
| Actor step 4 | "Head updates the Physics or Circuits laboratory log" → "Head reviews the usage entries generated for the term" |
| System step 4 | "System writes the log entry and makes it available to reporting" → "System generates the usage entry when a session closes and makes it available to reporting" |
| Postconditions | "Log entries are stored and made available to reporting" → "Usage entries are generated from completed sessions and made available to reporting" |

Actor step 1, "Head opens Laboratory Logs and Schedule", stays — the head does still open it.

#### Paper — elsewhere

| Location | Change |
| --- | --- |
| Table 12, row *Dean's office issues the term schedule* | Destination reads "Laboratory Schedule, Physics and Circuits Laboratory Logs". Remove the logs — a schedule event does not touch them |
| Table 12, new row | Event "Laboratory session closes" / Trigger "The session reaches its terminal state after return reconciliation" / Source **System** / Use Case "Manage Laboratory Logs & Schedule" / Response "Usage entry generated from the session and any borrowing recorded against it" / Destination "Physics and Circuits Laboratory Logs, End-Term Report". The forecast row already uses System as a source |
| Table 17, Postconditions | Add "A laboratory usage entry is generated for the session." |
| Table 25, Preconditions | Add "The usage entries for the term have been generated." |

**Needs no change, and is confirming evidence:** §1.5.1's "completed transactions retained in
the laboratory logs"; Gap 05; Table 25's "generated directly from stored records"; Figures 21
and 22, which already describe the log screens as analytics views; §3.1 Table 9, which
describes the manual current system and is correct as the as-is.

**Free correction while you are in Table 26's neighbourhood:** the Figure 21 description says
"The Physics head can monitor…". There is one Physics and Circuits Laboratory Head, per
Table 30. Change to "The laboratory head".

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

**B7. Sub-processes are chained where they are independent. REVISED — this splits in two.**

*Process 5.0 is largely defensible.* `updated quantity` from 5.2 into 5.3 Raise Low Stock
Alert is genuine causation: a stock update is exactly what triggers a reorder-level check.
`new item record` from 5.1 into 5.2 is arguable, since registration establishes the opening
quantity. Recommended fix is additive rather than structural: relabel 5.1 to 5.2 as
`initial quantity`, and add a direct `Equipment Update` flow from LABORATORY HEAD into 5.2
so that adjusting stock on an existing item does not have to pass through registration.
The new 5.4, 5.5 and 5.6 from B1 each take their own flow from LABORATORY HEAD.

*Process 6.0 is not defensible and must be rewired.* `schedule entry` into "Record Broken,
Loss, Consumed Items", then `loss entry` into the Circuits log, then into Physics, then into
Daily Task, asserts a causal chain that does not exist. Recording the Dean's term schedule
does not cause a broken item to be logged. Replace the four inter-process flows with
independent inputs from the single external entity:

| Flow | From | To |
| --- | --- | --- |
| `schedule update` | LABORATORY HEAD | 6.1 |
| `loss adjustment` | LABORATORY HEAD | 6.2 |
| `log adjustment` | LABORATORY HEAD | 6.3 / 6.4 |
| `daily task entry` | LABORATORY HEAD | 6.5 |

The existing single `Update Laboratory Logs / Schedule` arrow into 6.1 fans out into these.
Every sub-process is then driven by the same external entity, which is what an
administrative maintenance process should look like.

**The derived write does NOT belong on this diagram.** An earlier version of this table
listed a `session usage` flow from Process 3.8 into 6.3 / 6.4. That was wrong. Process 3.8
is inside the system boundary, so it cannot appear as an external entity, and a Level 2
diagram may only show the external entities and data stores its parent touches on Level 1 —
Process 6.0 touches LABORATORY HEAD, D6, D7, D8, D9 and D10, and no other process. Two
sub-processes in different parents never connect directly on a child diagram; they
communicate through a data store.

Place the derived write where the work actually happens instead:

| Diagram | Change |
| --- | --- |
| Process 3.0 | Add `laboratory usage entry` from **3.8 Reconcile Issued vs Returned** to **D8 / D9**, alongside its existing writes to D2 and D5 |
| Level 1 | Add the matching flow from **Process 3.0** to **D8** and **D9**. Level 1 currently shows D8/D9 written only by Process 6.0 and read by Process 7.0, so without this the two levels do not balance |
| Process 6.0 | 6.3 and 6.4 keep only the manual-adjustment input from LABORATORY HEAD |

**B8. D7 is written by two processes. RESOLVED — 3.9 owns the transactional write, 6.2
becomes the manual-adjustment path.**

This is no longer a free choice. Once 6.3 and 6.4 became manual-adjustment paths under A4,
6.2 must follow or Process 6.0 holds two different kinds of sub-process.

**Do not delete 6.2.** The Broken, Loss and Consumed screen carries an "Add log" control,
so the prototype already requires a way to record a loss that did not arise from a
borrowing transaction — equipment broken during maintenance, or stock found missing at an
inventory count. Deleting 6.2 would leave that button with no process behind it.

Relabel 6.2 to "Record Broken, Loss, Consumed Items (Manual Adjustment)" and drive it from
LABORATORY HEAD, not from 6.1.

Two consequences in the ERD, both applied:

- `BLC_LOG` gains `entry_source` (Derived | Manual), symmetric with `LAB_USAGE_LOG`.
- `LAB_SESSION : BLC_LOG` relaxes from 1:0..N to **0..1:0..N**. A manual adjustment has no
  session and no borrowing item, so a mandatory session was wrong the moment 6.2 became a
  manual path. This was a defect in the delivered ERD.

**B9. The combined Level 2 sheet is stale.** `SOMADA_DFD_Level2_v2 (12).png` shows Process
5.0 with sub-processes numbered 5.3, 5.2, 5.3 — a duplicate. The standalone
`Process 5.0 v2` is correct. Either regenerate the combined sheet or do not present it.

**B10. Process 1.0 has no chemicals or reagents step. DOWNGRADED to cosmetic — skipping it
was the right call.**

The original finding was overstated. A Level 2 sub-process earns its box by transforming
data or touching a data store; a free-text field on a form does neither. Chemicals are
request details, so 1.6 Fill Out Request Details already captures them and 1.8 Save
Reservation Request already persists them to D1.

The decisive parallel is `REQUEST_ITEM`, which likewise has no dedicated sub-process — the
selected items are carried from 1.1 into the request and written by 1.8. Nobody would call
that a defect, and `REQUEST_CHEMICAL` is the same kind of line-item child of the same
composite store. It needs a sub-process no more than `REQUEST_ITEM` does.

Optional one-word fix if you want the traceability visible: relabel 1.6 to "Fill Out Request
Details and Chemical Write-In". No structural change, no new flows.

**B12. D7 is written by THREE processes, not two.** Process 4.4 "Record Damage / Loss
Entry" writes D7, in addition to 3.9 and 6.2. This is a duplicate of 3.9: Table 18 states
that "damage or loss is identified during the post-session check rather than reported
separately", and the post-session check *is* the return check that 3.9 already classifies.
The same physical event is written twice.

Fix: 3.9 keeps the write. Convert **4.4 to a read** — "Retrieve Damage / Loss Entry",
`damage entry` flowing **from** D7 into 4.5 Create Clearance Form. Process 4.0 then reads
what the return produced instead of re-recording it, and D7 is left with exactly two
writers: 3.9 derived, 6.2 manual adjustment. This supersedes the two-writer framing in B8.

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

**C2. Chemicals and reagents are scoped in Section 5.2 but not in Section 1.5. CLOSED.** Applied to Section 1.5.3. The B10 dependency was withdrawn when B10 was downgraded — a free-text form field does not earn a Level 2 sub-process, any more than REQUEST_ITEM does. Figure 31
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


---

## D. Manual input — what stays, and what should be derived

The end-term report is already fully derived (Table 25, Process 7.0). The question is what
else still requires a human to type something.

### D1. Irreducibly manual — these cannot be automated and should not be

Each is either a physical-world observation the system has no way to sense, or a human
decision that is the whole point of the step.

| Input | Where | Why it stays |
| --- | --- | --- |
| Credentials | 10.1 | Authentication |
| Requested items, request type, usage type, date and room | 1.1, 1.3, 1.4, 1.6 | The requester's choices |
| Approve or decline | 2.3 | The approval decision itself |
| Group member IDs | 3.3 | The head verifies who physically turned up |
| Quantity issued | 3.5 | Physical count handed over the counter |
| Quantity returned | 3.7 | Physical count handed back |
| Broken or lost classification | 3.9 | Physical inspection of the item |
| New equipment and stock arrivals | 5.1, 5.2 | The system cannot know a delivery arrived |
| Edit and remove | 5.4, 5.5 | Corrections to the catalogue |
| Dean's term schedule | 6.1 | Re-keyed from the Dean's office; no integration is in scope |
| Decision to dispose, and the reason | 8.1 | A judgement about a physical item |
| Clearance settlement | 4.7 | Confirming the student actually settled |

**Do not remove the manual-adjustment paths in 6.2, 6.3 and 6.4.** A loss discovered at an
inventory count, or equipment broken during maintenance, has no borrowing record behind it
and would otherwise be unrecordable. The Broken, Loss and Consumed screen already carries
an "Add log" control, so removing the process would leave a button with nothing behind it.

### D2. Currently manual, should be derived — four real findings

| # | Now | Should be | Source |
| --- | --- | --- | --- |
| 1 | 4.4 re-records the damage entry the return already wrote | 4.4 becomes a read from D7 | See B12 |
| 2 | Daily Task asks the head for `sessions completed` | Pre-fill from the `LAB_SESSION` rows dated that day; the head confirms or overrides | Table 27 |
| 3 | Service Request Form 1 asks for name, year and section, and department as free text | Auto-fill from `STUDENT` once the student number is entered; only a first-time student types them. `Date Requested` is the system date, not a field | Figure 29 |
| 4 | Waste disposal asks the head to classify each entry as general or hazardous | Default from the item — spent batteries, soldering lead and discarded electronics are hazardous by their nature, not by a per-disposal judgement. The head overrides on exception | Table 19, Section 1.2 item 6 |

Finding 4 implies one ERD change: `ITEM` gains `default_waste_class` (General | Hazardous),
and `WASTE_DISPOSAL.waste_class` defaults from it rather than being entered each time.

### D3. Reduce without changing the model

`Quantity issued` in 3.5 should default to the approved quantity from the request, with the
head keying a value only when the exception in Table 16 applies and a reduced quantity or
substitute is supplied. That is a screen behaviour, not a process or entity change.

---

## Status board — as of 2026-08-10

Twenty-four findings in total: five contradictions (A), twelve DFD defects (B), four
documentation gaps (C), and three manual-input observations (D).

### Closed — 11

A1, A2, A3, A4, A5 (paper side), B8, C1, C2, C3, C4, and D1 as an observation requiring no
action. All paper edits are in the live document, verified, with two backups taken.

### Open, DFD work in flight — 10

| # | Item | Where |
| --- | --- | --- |
| 1 | B1 — add 5.4 Edit, 5.5 Remove, 5.6 Search | Process 5.0 |
| 2 | B7a — delete the 5.3→5.4, 5.4→5.5 and 5.5→5.6 chains | Process 5.0 |
| 3 | B7b — delete the remaining 6.1→6.2 connector | Process 6.0 |
| 4 | A5 — add `Session Data` (D1), `Borrowing Data` (D2), `Item Data` (D5) reads into Process 6.0 | **Level 1** |
| 5 | B2 — add the stock-deduction flow from 8.3 to D5 | Process 8.0 |
| 6 | B3 — add the general/hazardous classification step | Process 8.0 |
| 7 | B4 — give 7.6 an output flow to the Laboratory Head | Process 7.0 |
| 8 | B6 — delete the `Returned Quantity` flow to the Dean | Context Diagram |
| 9 | B11 — widen the assistant's read range from D1-D8 to D1-D9 | Process 9.0 |
| 10 | B12 — convert 4.4 from a write to a read of D7 | Process 4.0 |

Item 10 is new and was not in the original plan. Items 3 and 4 came out of reviewing the
redrawn Process 6.0.

### Deliberately skipped — 3

B5 (add STUDENT to Process 4.0), B9 (regenerate the stale combined Level 2 sheet — simply do
not present it), B10 (chemicals sub-process in Process 1.0, downgraded to cosmetic).

### Deferred improvements, not defects — 3

D2 items 2 to 4: pre-fill `sessions completed` on the Daily Task log from the day's sessions;
auto-fill requester details on Service Request Form 1 from the student number; default the
hazardous classification from the item rather than asking per disposal. None is required for
Defense 1 and all three touch the prototype or the ERD rather than the DFDs.

### Cosmetic, one minute each

Mixed label casing on the redrawn Process 6.0. D7 drawn twice on Process 6.0 — legal, but
either connect the existing store to 6.3 or mark the repeat.

---

# E. Second scan — Final Diagrams folder, 2026-08-10

Scanned: Level 0, Level 1, Use Case, and Processes 1.0 through 10.0 as uploaded to
`Final Diagrams`, each cross-checked against the live paper.

## Confirmed fixed — 12

B1 (5.4/5.5/5.6 added), B2 (`Stock Deduction` 8.3→D5), B3 (8.3a Classify Waste), B4 (7.6 now
outputs `AI Insight Summary`), B5 (STUDENTS entity added to Process 4.0), B6 (`Returned
Quantity` moved off the Dean), B7a (no 5.3→5.4→5.5→5.6 chain), B7b (6.1→6.2 and 6.2→6.3 both
gone), B8 (6.2 relabelled Manual Adjustment), B11 (D1-D9), A4/A5 Level 2 (6.3 Generate
Laboratory Usage Entry with four reads, 6.4 renumbered), A5 Level 1 (Session, Borrowing and
Item Data reads added to Process 6.0).

## E1 — BLOCKERS: four defects introduced by the fixes, one not done

**E1.1 `5.6 Search and Filter Catalouge` has no output and no data store.** It receives
`Search and Filter Equipment` from the head and produces nothing. This is the identical defect
to the original B4. *Fix:* add `catalogue query` 5.6→D5, `catalogue data` D5→5.6, and
`filtered catalogue` 5.6→LABORATORY HEAD.

**E1.2 Level 0 and Level 1 are missing `AI Insight Summary`.** Fixing B4 added the output at
Level 2 only. Process 7.0 now emits a flow its parent levels do not show. *Fix:* add
`AI Insight Summary` from Process 7.0 to LABORATORY HEAD on Figure 3, and from the system to
LABORATORY HEAD on the context diagram.

**E1.3 Level 0 and Level 1 are missing the catalogue search request and response.** Fixing B1
added 5.6 at Level 2 only. *Fix:* add `Catalogue Query` (head→5.0) and `Filtered Catalogue`
(5.0→head) at Level 1, and the matching pair on the context diagram. Depends on E1.1.

**E1.4 Process 4.0 draws a flow between two external entities.** `Issued Clearance Copy` runs
from LABORATORY HEAD directly to STUDENTS. A data flow must have a process at one end;
anything passing between two external entities is outside the system boundary and cannot be
drawn. *Fix:* delete it and run `issued clearance copy` from **4.6** to STUDENTS.

**E1.5 B12 was not done — and note that fixing it REDUCES manual work, it does not add any.**
As drawn, the head records the same damage twice: once at 3.9 when classifying unreturned items
during the return, and again at 4.4 when raising the clearance. Table 18 settles it — "damage or
loss is identified during the post-session check rather than reported separately" — and the
post-session check is the return check. Converting 4.4 to a read removes the second entry.
Manual damage entry then exists in exactly two places: 3.9 during the return, and 6.2 for a loss
with no session behind it.

**B12 detail.** 4.4 Record Damage / Loss Entry still writes D7 with `status update`.
D7 still has three writers: 3.9, 4.4 and 6.2. *Fix:* convert 4.4 to a read — rename
"Retrieve Damage / Loss Entry", flow `damage entry` **from** D7 into it.

## E2 — Level balancing, still open

**E2.1 Level 1 must show Process 6.0 both reading and writing D7.** 6.2 writes it, 6.3 reads
it. A single flow cannot represent both.

**E2.2 Level 1 still labels the head's input `Update Laboratory Logs/ Schedule`.** Level 2
now calls it `Schedule Update`, and the head no longer updates logs. Same on the context
diagram, which reads `Laboratory Logs / Schedule Update`.

## E3 — Unlabelled data flows (3)

Every flow needs a label. **E3.1** LABORATORY HEAD→8.1 (should be `Disposal Entry`).
**E3.2** STUDENT/FACULTY→9.1 (`Chatbot Inquiry`). **E3.3** 9.6→STUDENT/FACULTY
(`Chatbot Response`).

## E4 — Semantics and naming (7)

**E4.1** Process 9.0 returns the answer to the user from **9.6 Log Conversation**. Logging is
a side effect; the answer should leave from **9.5 Compose Natural Language Response**.
**E4.2** 7.3 is named `Identify Damage Entry` but reads D7-D11, which now includes the
laboratory logs, daily task logs and disposal records. Rename `Collect Log and Damage Data`.
**E4.3** Process 4.0's 4.7 input is labelled `Approve Clearance`. Table 18 says the head marks
a clearance Cleared or Replaced on settlement; nothing is approved. Rename `Settlement Confirmation`.
**E4.4** Process 4.0 names the entity `STUDENTS`; every other diagram uses `STUDENT`.
**E4.5** Process 5.0 labels both 5.4→D5 and 5.5→D5 as `Equipment Update`, so an amendment and
a deletion are indistinguishable. Use `amended record` and `record removal`.
**E4.6** 5.3 Raise Low Stock Alert receives `Save confirmed` from D5, implying it writes.
An alert reads a level and emits an alert; drop the write.
**E4.7** Process 1.0 labels STUDENT/FACULTY→1.1 as `Reservation Form Submission`, but 1.1 only
displays the equipment module — submission happens at 1.8. Relabel `form request`.

## E5 — Typographical (3)

**E5.1** `Catalouge` → `Catalogue` (5.6). **E5.2** `Record Waste Diposal` → `Disposal` (8.3).
**E5.3** `reciept + Status` → `receipt + status` (4.7).

## E6 — Numbering

**E6.1** Process 8.0 reads 8.1, 8.2, **8.3a**, 8.3, 8.4 — the "a" sub-process sits *before* the
number it is derived from. Renumber to 8.3 Classify Waste, 8.4 Record Waste Disposal,
8.5 Issue Disposal Confirmation.

## E7 — Paper cross-check (3)

**E7.1 Table 26 claimed a review that Process 6.0 does not deliver. APPLIED.** The Brief
Description now reads that the logs "are viewed through the dashboard and end-term report
screens rather than maintained by hand", and actor step 4 has been replaced with the
manual-adjustment path that Process 6.2 actually provides: "Head records any broken, loss or
consumed adjustment that did not arise from a borrowing transaction, such as an item damaged
during maintenance or found missing at an inventory count." That path had never been documented
anywhere in the paper, so the relabelled 6.2 now has a written basis.

**E7.2 Table 20's removal exception is not modelled.** "If removal is attempted for an item
with an outstanding issued quantity, the system refuses it." 5.5 shows no refusal path.
*Fix:* add `removal refused` from 5.5 to LABORATORY HEAD. Optional — exceptions are not
obligatory in a DFD, but this one is a named business rule.

**E7.3 Table 19's hazardous flag has no destination.** 8.3a classifies, but nothing shows
hazardous entries being separated. *Fix:* label the 8.3→D11 flow `disposal record + waste
class`, or add `hazardous collection list` from 8.3 to LABORATORY HEAD. Optional.

---

# F. Third scan — Final Diagrams v2, 2026-08-10

Pass 1 covered Level 0 v2, Level 1 v2, Process 4.0, Process 5.0 and Process 8.0. E1.4 was
excluded at the team's request. Processes 1.0, 2.0, 3.0, 6.0, 7.0, 9.0, 10.0, the Use Case
Diagram and the 23 screens in `Original Screens` are pass 2.

## Confirmed fixed — 10

E1.1 (5.6 now reads D5 and returns `Filtered Catalogue`), E1.2 (`AI Insight Summary` on both
Level 0 and Level 1), E1.3 (`Catalogue Query` / `Filtered Catalogue` on both levels),
E1.5 / B12 (4.4 is now **Retrieve** Damage / Loss Entry, reading D7 — D7 is down to two
writers), E4.3 (`Settlement Confirmation`), E4.4 (`STUDENT` singular), E4.5 (`amended record`
and `record removal` now distinct), E5.1 (`Catalogue`), E5.2 (`Diposal` gone), E6.1 (Process
8.0 renumbered 8.1–8.5).

## F1 — Regression introduced by the E5.2 typo fix

**F1.1 Process 8.4 is now named `Disposal` — a bare noun.** Every other sub-process across all
ten diagrams is Verb + Object: Receive Disposal Entry, Withdraw Item From Loss Logs, Classify
Waste, Issue Disposal Confirmation. Fixing the typo dropped the verb. *Fix:* rename to
**Record Waste Disposal**.

**F1.2 The 8.2→8.3 flow is labelled `Withdraw Item`, identical to the 8.2→D7 flow.** Two
different flows carrying the same name. The earlier version correctly used `withdrawn item`
for the inter-process flow. *Fix:* restore `withdrawn item`.

## F2 — Still open

**F2.1 E2.2 not done.** Level 1 still reads `Update Laboratory Logs/ Schedule` and the context
diagram still reads `Laboratory Logs / Schedule Update`. Process 6.0 calls it `Schedule Update`
and the head no longer updates logs. *Fix:* `Schedule Update` on both.

**F2.2 E5.3 not done.** Process 4.7 still reads `reciept + status`. *Fix:* `receipt + status`.

**F2.3 E2.1 unverified.** Level 1 shows a single `Broken,Loss & Consumed Data` flow between
Process 6.0 and D7, but 6.2 writes it and 6.3 reads it. Confirm the flow is bidirectional or
split it in two.

## F3 — New defects

**F3.1 Process 8.3→8.4 is unlabelled.** The arrow from Classify Waste into 8.4 carries no
name. *Fix:* `classified item`.

**F3.2 Process 4.1 input from LABORATORY HEAD is unlabelled.** *Fix:* `damage finding` or
`post-session check`.

**F3.3 Process 5.3's store labels are reversed.** `stock level` points from 5.3 **into** D5,
and `return` comes back. An alert reads a level; it does not send one. *Fix:* `stock query`
outbound, `stock level` inbound.

**F3.4 Process 4.5 writes D4 with the label `status update`.** 4.5 *creates* the clearance —
an insert, not a status change. 4.7 legitimately uses a status label. *Fix:* `clearance record`.

**F3.5 Process 4.4's outbound flow repeats the process name.** `Retrieve Damage / Loss Entry`
is both the box name and the flow name. *Fix:* `damage query`.

**F3.6 Level 1 label casing.** `AI Insight summary` is lower-case against `Dashboard Metrics`
and `Demand Forecast` beside it.

---

# G. Fourth scan — Final Diagrams v3, 2026-08-10 11:10

Every file except the Use Case Diagram was re-uploaded. Screens excluded — the team is
revising them. E1.4 excluded at the team's request. Scanned this pass: Level 1, Process 4.0,
Process 6.0, Process 8.0.

## Confirmed fixed — 8

F1.1 (8.4 is **Record Waste Disposal** again), F1.2 (`withdrawn item` restored), F2.1
(Level 1 now reads `Schedule Update`), F2.2 (`receipt + status`), F3.1 (8.3→8.4 labelled
`classified item`), F3.2 (4.1 input labelled), F3.4 (`clearance record`), F3.5
(`damage query`), F3.6 (`AI Insight Summary` capitalised).

Process 6.0 is clean: no chains, four labelled reads into 6.3, no external input to 6.3.

## G1 — BLOCKER

**G1.1 Process 7.0 is not in the folder.** `Level 2 All Processes` holds nine diagrams:
1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 9.0, 10.0. The only Process 7.0 anywhere in Drive is
`Process 7.0 v3.png` in the deprecated `Original Diagrams` folder, dated 9 August — before the
`AI Insight Summary` output was added for B4. Process 7.0 carries the end-term report, the
dashboard and the forecast, and it is the diagram that E1.2 and E4.2 were raised against.
**Upload it, or Figure 10 in the paper will point at a diagram that no longer matches Level 1.**

## G2 — New defects

**G2.1 `damage finding` is used twice on Process 4.0.** It labels both the LABORATORY HEAD→4.1
input and the 4.1→4.2 output. Same duplicate-label fault that F1.2 was on Process 8.0. *Fix:*
the head's input is `post-session check`; the 4.1 output stays `damage finding`.

**G2.2 Process 8.1→8.2 is now unlabelled.** The flow that previously carried `disposal entry`
between the two sub-processes has lost its label. *Fix:* `disposal entry`.

**G2.3 Level 1 label collisions.** Two places render on top of each other: `Request ID` beside
Process 1.0 is split across two lines and overlaps `Request Reference`, and `Item Data`
overlaps `Schedule Data` beside Process 6.0. Legible on screen at full zoom, not legible at
print size. *Fix:* nudge the label boxes apart before exporting.

## G3 — Still unverified

**G3.1 F2.3.** Level 1 still shows a single `Broken,Loss & Consumed Data` flow between
Process 6.0 and D7. 6.2 writes it and 6.3 reads it, so one arrow cannot serve both. Confirm the
connector is bidirectional or split it.

**G3.2 Process 8.4's inbound `Disposal Record`.** 8.4 appears to have an inbound flow labelled
`Disposal Record` from the D11 side in addition to its outbound write. Verify; 8.4 should write
D11, not read it.

**G3.3 Process 6.0 draws D7 twice** — once as its own store for 6.2, once inside the merged
`D1 - D2, D5 & D7` box for 6.3. Legal, but unmarked. Either connect the existing store to 6.3
or mark the repeat.

**G3.4 Process 6.0 label casing** remains mixed: `Schedule Update`, `loss adjustment`,
`Daily Task Entry`, `schedule data`, `save confirmed`, `Save Confirmed`, `loss data`,
`task log`.

## G4 — Not yet re-scanned in v3

Level 0, Process 1.0, 2.0, 3.0, 5.0, 9.0, 10.0. All were re-uploaded and all carry open items
from earlier passes: F3.3 on Process 5.0 (reversed `stock level` labels), E3.2 and E3.3 on
Process 9.0 (unlabelled chatbot flows), E4.1 on Process 9.0 (the answer leaves from 9.6 rather
than 9.5), E4.7 on Process 1.0 (`Reservation Form Submission` on the wrong sub-process), and
F2.1 on Level 0 (`Laboratory Logs / Schedule Update`).

---

# H. Fifth scan — Level 2 All Processes v2, 2026-08-10 12:16

All ten process diagrams are present. Level 0 and Level 1 are byte-identical to the 11:01 and
11:04 uploads, so their open items stand. Scanned this pass: Processes 5.0, 7.0, 9.0.

## Cleared

**G1.1 — Process 7.0 is back.** The blocker is gone. 7.6 outputs `AI Insight Summary` to the
laboratory head, matching Level 1 and the context diagram, and **E4.2** is fixed: 7.3 is now
`Collect Log and Damage Data`, which is what it actually does now that D8 and D9 are in its
read range.

**F3.3 — Process 5.3 corrected.** `stock query` outbound, `stock level` inbound. The alert now
reads a level instead of sending one. Process 5.0 is clean.

**E3.2 and E3.3 — Process 9.0 flows labelled.** `Chatbot Inquiry` on both inbound arrows,
`Chatbot Response` on both outbound.

**G3.2 — withdrawn, my error.** 8.4 writes `Disposal Record` to D11 and receives
`Save Confirmed`. Correct as drawn; I misread the arrowheads at low resolution.

## H1 — Still open

**H1.1 (was E4.1) Process 9.0 returns the answer from 9.6 Log Conversation.** 9.5 composes it;
9.6 logs it. As drawn, the logging step is what replies to the user. Two arrows to move.
Defensible if you say 9.6 "logs and returns", but 9.5 is the honest source. Low severity.

**H1.2 (was G3.1) Level 1 needs two D7 flows for Process 6.0, not one.** Do not delete the
existing flow — 6.0 genuinely touches D7. Draw the pair: `Broken, Loss & Consumed Data`
outbound (6.2's write) and `Session Loss Data` inbound (6.3's read). This is the aggregate of
what Level 2 already shows.

**H1.3 (was F2.1, Level 0 half) The context diagram still reads `Laboratory Logs / Schedule
Update`.** Level 1 and Process 6.0 both say `Schedule Update`, and the head no longer updates
logs.

**H1.4 (was G2.2) Process 8.1→8.2 needs its own label.** Keep `Disposal Entry` on the
LABORATORY HEAD→8.1 flow — that name appears on Level 1 and the context diagram and must match.
Name 8.1's *output* `received entry`, completing the pattern 8.1 `received entry`, 8.2
`withdrawn item`, 8.3 `classified item`. Using one name for both a process's input and its
output makes 8.1 a pass-through box that transforms nothing.

*Why the same duplication is fine on 8.4:* `Disposal Record` labels one output going to two
destinations, D11 and 8.5. That is normal. The 8.1 case would be the same name on an input and
an output, which is not.

## H2 — New, minor

**H2.1 Process 7.3's output is still labelled `damage entries`** although the sub-process was
renamed to collect log *and* damage data. *Fix:* `log and damage entries`.

**H2.2 Process 7.0 uses `Data Rep` three times** as the outbound store query on 7.1, 7.2 and
7.3. The abbreviation is not defined anywhere; it reads as neither "data report" nor "data
request". *Fix:* `data request`. The inbound side is also inconsistent — `Trans Data` on 7.1
and 7.2, `Log Data` on 7.3.

## H3 — Not yet scanned in this upload

Processes 1.0, 2.0, 3.0, 4.0, 6.0, 8.0, 10.0. Carried-forward items to check when scanned:
G2.1 on 4.0 (`damage finding` used twice — reported fixed), H1.4 on 8.0, E4.7 on 1.0
(`Reservation Form Submission` labelling the flow into 1.1 Display Equipment Module rather
than the submission at 1.8), and the extra-issuance gap on 3.0 (a group running short
mid-session has no sub-process to record additional items against the borrowing record).

## H4 — Second sweep of the v2 upload

**Clean now:** Process 8.0 (H1.4 fixed — `received entry`, completing the pattern
`received entry` / `withdrawn item` / `classified item`), Process 4.0 (G2.1 fixed —
`post-session check` on the head's input, `damage finding` on 4.1→4.2), Process 5.0,
Process 7.0 apart from H2.1 and H2.2.

**H4.1 — DOWNGRADED. My "no path into D1" claim was wrong.** Process 1.0 is a step-by-step
wizard: the requester opens it at 1.1, and the data accumulates along the chain —
`selected items` → `available blocks` → `request type` → `usage type` → `validated request` →
1.6 enters the details → `request details` → `confirmed slot` → 1.8 writes D1. The path exists.
Drawing one actor input at the head of a wizard rather than one per step is a normal
simplification and is defensible.

What survives is narrower and cosmetic: Level 1 and the context diagram call the requester's
flow `Reservation Form Submission`, and Level 2 now calls it `Form Request`, so the aggregate
name no longer appears in the decomposition. Either add a second `Reservation Form Submission`
arrow into 1.6, or say in one sentence at the defense that `Form Request` is the Level 2 name
for the same interaction. Not worth a redraw.

This is the fourth time a label fix has broken a neighbouring flow (F1.2, G2.1, G2.2, H4.1).
Before exporting, check the flow on either side of anything renamed.

## H5 — Not scanned in the v2 upload

Processes 2.0, 3.0, 6.0 and 10.0. All four were clean at their last inspection; each was
re-exported, so a regression is possible but none carries an open item. Process 3.0 still has
the documented extra-issuance gap: a group running short mid-session has no sub-process to
record additional items against the borrowing record, and that consumption feeds the
auto-generated laboratory logs.

## H6 — Final sweep, Processes 2.0, 3.0, 10.0

Scanned. **Process 10.0 is clean. Process 3.0 is structurally clean.** Nine of the ten Level 2
diagrams have now been checked in this upload; only Process 6.0 was not re-opened, and it was
clean in the previous version with no design change since.

**H6.1 — Table 15 requires a notification that no process emits.** Table 15's postconditions
include "The requester is notified of the outcome", and its system step 4 reads "System
notifies the requester of the outcome." Process 2.0 ends at 2.5 Update Request Status writing
D1, with no output to STUDENT or FACULTY, and Level 1 connects Process 2.0 only to FACULTY and
DEAN. The requester currently learns the outcome only by pulling status through 1.9.
*Fix:* add `Approval Outcome` from **2.5** to STUDENT and FACULTY on Level 2, and the matching
flow from Process 2.0 on Level 1 and the context diagram. Alternatively amend Table 15 to say
the outcome is retrieved through request tracking rather than pushed — but the table currently
promises a push.

**H6.2 — Process 3.0's two writes have no acknowledgement.** 3.8 sends `reconciled quantities`
to D2/D5 and 3.9 sends `loss classification` to D7, both one-way. Every other store interaction
across all ten diagrams pairs a write with a return. Cosmetic, but it is the kind of asymmetry
a panel scanning for inconsistency will land on. *Fix:* add `save confirmed` on both.
