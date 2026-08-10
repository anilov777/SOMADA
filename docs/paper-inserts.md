# Paper inserts and required edits — Defense 1

Target document: *SOMADA Paper - MSYADD1 (restructured 2026-08-07)*
(`1puFPW9om62dc75iBS2X2_n7Yy89l79c9kP3yTWOxiE4`)

Two things are being added: the body of §4.3.3, which currently reads `wala pa`, and a
new §4.3.4 that does not exist. Nine existing passages must change to stay consistent
with them. The panel cross-references the ERD against the use case postconditions;
inconsistency there costs more than a missing diagram.

---

## A. Replace §4.3.3 body

> Figure 14 presents the entity-relationship diagram of the proposed system. The model
> comprises twenty-seven entities and fifty-one relationships. Fourteen of the entities
> correspond directly to the fifteen data stores of the Level 1 data flow diagram in
> Figure 3; the Physics and Circuits laboratory logs, D8 and D9, are held in a single
> `LAB_USAGE_LOG` entity discriminated by `room_id`, since the two stores carry
> identical structure and differ only by room. The remaining thirteen entities are master
> data, associative entities resolving a many-to-many relationship, or line-item
> children of a composite store; a Level 1 data flow diagram does not decompose
> composite stores, so their absence from Figure 3 is expected. Table 29 sets out the
> reconciliation of each data store to its entity.
>
> Four modelling decisions govern the design. First, students and faculty are held as
> master entities although neither holds a system account, because Section 1.5.1
> requires clearance to be raised against the accountable student and the gap analysis
> identifies the absence of any named student in the current workbook as the defect
> being corrected. Neither entity carries credentials; identity and authentication are
> separate concerns, and no registrar interface is required because a row is created
> the first time a valid NU identification number is entered.
>
> Second, a whole-term request is decomposed into `LAB_SESSION` occurrences. Section 1.5.2
> defines a whole-term request as repeating for every session of the term, so a single
> request row cannot carry the date of use, cannot be conflict-checked against the
> schedule for each occurrence, and cannot be completed per session. One `LAB_SESSION` row
> is generated for a one-time request and one per scheduled occurrence for a whole-term
> request. Borrowing records, laboratory usage logs and broken, loss and consumed
> entries attach to the laboratory session rather than to the request, and the session
> count supplies the horizon that the demand forecast in Table 21 compares against. The
> entity is named `LAB_SESSION` rather than `SESSION` because Process 10.3 already uses
> the word for the login session it establishes.
>
> Third, the group taking a session is held twice, as `REQUEST_GROUP_MEMBER` and as
> `BORROWING_GROUP_MEMBER`. The first records the group declared when the request is
> filed, which may be days in advance; the second records the group confirmed by the
> laboratory head at release, which Process 3.3 supplies as Group Member ID and which
> Table 18 makes the source of the accountable member. Clearance is raised along the
> confirmed group, since accountability must attach to the students who actually
> attended rather than to those named on the form.
>
> Fourth, `item_type` is held separately from `category_id` on the `ITEM` entity. The
> category identifies the collection to which a holding belongs; `item_type` records
> whether the holding is equipment or a consumable. The separation is required because
> the rule stated in Section 1.5.3 and enforced in Table 17, that equipment can never be
> recorded as consumed, is a constraint on the item type and cannot be evaluated from a
> category label alone.

Insert as **Table 29** immediately after (renumber the existing Table 29 Product Roadmap
to Table 30, and Table 30 User Classes to Table 31): the reconciliation table in
`docs/ERD-data-dictionary.md` under *Data store reconciliation*.

Insert **Figure 14**: `docs/diagrams/SOMADA_ERD.drawio`, exported to PNG at 300 dpi.

---

## B. Insert new §4.3.4 Activity Diagrams

Place after §4.3.3, before *V. Results and Discussion*. Update the table of contents.

> ### 4.3.4 Activity Diagrams
>
> Figures 15 to 18 present the activity diagrams of the proposed system. Figure 15
> models the laboratory service request lifecycle end to end, from filing at the
> kiosk through approval, issuance, return and clearance, and is partitioned into four
> swimlanes corresponding to the actors of Figure 1. Figures 16 to 18 model the three
> processes that operate outside that lifecycle: inventory maintenance, waste disposal
> and consumable demand forecasting. Each decision node carries the guard conditions
> stated in the exception conditions of the corresponding use case description.
>
> **Figure 15: Activity Diagram — Laboratory Service Request Lifecycle.** Covers Tables
> 14 to 18. The decision on the request basis applies the two-day advance requirement
> for out-of-schedule filing stated in Section 1.5.2. The decision on usage type
> separates a facility-use-only session, which issues no equipment, from a laboratory-use
> session. The decision on item type at return enforces the rule that unreturned
> equipment is classified as broken or lost and never as consumed. The flow returns to
> issuance while sessions remain on a whole-term request, and reaches Completed only when
> no session and no outstanding balance remains.
>
> **Figure 16: Activity Diagram — Manage Equipment Inventory.** Covers Table 20.
> Removal is refused where an issued quantity is outstanding, and an entry is rejected
> where a consumable is marked returnable or equipment is marked depletable.
>
> **Figure 17: Activity Diagram — Log Waste Disposal.** Covers Table 19. An item
> assessed as repairable is retained and produces no disposal entry; the classification
> is mandatory before the entry can be saved.
>
> **Figure 18: Activity Diagram — Forecast Consumable Demand.** Covers Table 21. The
> two degraded paths are modelled explicitly: insufficient historical depth suppresses
> the projected depletion date, and an unrecorded term schedule computes the forecast on
> consumption rate alone without a session horizon.

Figures 15–18 renumber the existing prototype figures: current Figure 15 (Login Page)
onward each shift by four, ending at Figure 41 (Waste Disposal). Update §5.2's sentence
"The screens of the prototype are presented in Figures 15 to 37" to read **Figures 19 to 41**.

---

## C. Required edits elsewhere — APPLIED 2026-08-10

Edits 1, 2, 3, 6, 7 and 8 were applied to the live document on 10 August via `replaceAllText`, verified with zero stale strings remaining. Edits 4, 5 and 9 are listed below but **not yet applied** — 4 and 5 are additions that need a sentence placed inside a specific table cell, which find-and-replace cannot target safely.

Backup: *BACKUP SOMADA Paper - pre-A-C-edits 2026-08-10* (`1jdIvd_3SA169RTyCWIV-zB250yB8FcgvpeWP2R-frCM`).

| # | Location | Current text | Change to | Why |
| --- | --- | --- | --- | --- |
| 1 | §1.5.1 item 1 | "status is tracked as pending, ongoing, approved or completed" | "status is tracked as Pending, Approved, Declined, Ongoing or Completed" | Wrong order — Table 16 makes Approved precede Ongoing. Declined is used in Table 15 but omitted from every enumeration. The ERD publishes this as an enum domain. |
| 2 | Table 12, row *Requester checks the status of a request*, Response column | "Pending, Ongoing, Approved or Completed" | same corrected list as above | Same defect. |
| 3 | Table 22, Brief Description and Flow | "Pending, Ongoing, Approved or Completed" | same corrected list as above | Same defect. |
| 4 | §1.5.2 item 2 | Defines whole-term and one-time requests | Add: "A whole-term request is recorded as a series of dated sessions, one for each occurrence in the term; a one-time request holds a single session." | Without this sentence the `LAB_SESSION` entity in Figure 14 has no basis in the scope. |
| 5 | Table 21, Preconditions | "The laboratory schedule for the term has been recorded." | Add: "Sessions have been generated for the requests of the current term." | Table 21 compares against "sessions remaining in the term"; state where that count comes from. |
| 6 | Table 14, Flow of Activities, actor step 5 | "Requester records the group members and submits the form." | "Requester declares the group members by student number and submits the form." | Backlog 02 requires student ID numbers; Service Request Form 1 does not capture them. The head confirms the group at issuance (Process 3.3), so the filing step is a declaration. |
| 7 | §IV Methodology, paragraph beginning "In the present term the increment produced" | "...the data flow diagrams at levels 1 and 2, and the entity-relationship diagram." | "...the data flow diagrams at levels 1 and 2, the entity-relationship diagram, and the activity diagrams." | The methodology currently does not promise an activity diagram. Presenting an unpromised model invites the question of why it exists. |
| 8 | §1.5.3 | Scope of the inventory module | Add: "Chemicals and reagents required for a session are stated on the request as a free-text description with quantity and unit, since they are not carried in the laboratory's standing inventory." | Figure 31 already justifies this; Section 1.5 does not mention it, so the scope statement and the prototype disagree. |
| 9 | Table 18, Preconditions | "A borrowing record identifies the group members for the session." | Keep unchanged — this is the authoritative statement. | Four sources agree the borrowing record holds the accountable group; only §1.5.1 and Table 14 place it on the request. The ERD models both. See `docs/diagram-audit.md` A1. |

---

## D. Known divergences to declare before the panel finds them

State these in the presentation. Each is defensible; none is defensible if the panel
raises it first.

1. **Service Request Form 1 captures `Student & Requester Name` as free text with no
   student number, and no form step captures the group roster.** Backlog items 02 and 07
   are scheduled for Sprints 4 and 2 respectively; the ERD models the target state.
2. **On-schedule versus out-of-schedule does not appear on Form 2.** §5.2 already
   defers this to Sprint 3 under Backlog 10. Say so.
3. **Form 2 labels the request type `Recurring` and the usage type `Per Class`.** The
   paper's vocabulary is whole-term/one-time and facility-use-only/laboratory-use. The
   prototype labels are being aligned to the paper, not the reverse.
4. **Form 5 shows the status `Pending Professor Signature`,** which is not in the status
   domain. It maps to `Pending`.
5. **The Broken, Loss and Consumed screen is keyed by professor, with no student
   column.** The `BLC_LOG` entity carries `accountable_student_id`; the screen is being
   updated. This is Gap 03 and it is the difference between the current system and the
   proposal — do not let it look unaddressed.
6. **Service Request Form 3 carries a free-text Chemicals / Reagents table** that is not
   in the §1.5 scope statement, not in any use case and not in any data store. It is
   modelled as `REQUEST_CHEMICAL`. Either add it to §1.5.3 or remove it from the form —
   the two must agree by the defense.
7. **Placeholder data.** The Broken/Loss/Consumed screen shows Total Consumed 322 and
   Total Lost 322 — identical. The Clearance Records screen shows six students carrying
   the same two items under the same reference BR-2026-0001. Regenerate before these
   screenshots go into the deck.
