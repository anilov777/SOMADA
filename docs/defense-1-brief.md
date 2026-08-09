# Defense 1 — brief

Scope of this defense: **Entity Relationship Diagram** and **Activity Diagram**.
Everything else is out of scope and should be declined politely if the panel drifts.

---

## What exists now

| Artefact | File | State |
| --- | --- | --- |
| ERD | `docs/diagrams/SOMADA_ERD.drawio` | 26 entities, 49 relationships, validated |
| AD-1 master | `docs/diagrams/SOMADA_Activity_AD1_Laboratory_Service_Request_Lifecycle.drawio` | 4 swimlanes, 60 nodes |
| AD-2 | `docs/diagrams/SOMADA_Activity_AD2_Manage_Equipment_Inventory.drawio` | 2 swimlanes |
| AD-3 | `docs/diagrams/SOMADA_Activity_AD3_Log_Waste_Disposal.drawio` | 2 swimlanes |
| AD-4 | `docs/diagrams/SOMADA_Activity_AD4_Forecast_Consumable_Demand.drawio` | 2 swimlanes |
| Data dictionary | `docs/ERD-data-dictionary.md` | generated |
| Paper inserts | `docs/paper-inserts.md` | drafted, not yet applied to the Google Doc |
| Mermaid source | `docs/diagrams/*.mmd` | review copies |
| Previews | `docs/diagrams/preview/*.png` | Mermaid auto-layout, **not** the deliverable |

Open `.drawio` files at <https://app.diagrams.net>. File → Export as → PNG, zoom 300%,
transparent background off, border 10.

**AD-1 is 2440 x 4530 px.** Do not shrink it onto one slide. Present it in two halves,
cutting at the approval boundary: filing and approval first, issuance through clearance
second. The full sheet goes in the paper as a landscape foldout.

---

## Regenerating

```bash
python3 -m tools.somada_diagrams.generate
```

Edit `tools/somada_diagrams/model.py` or `activities.py`, never the XML. The generator
refuses to write if the model breaks: unknown relationship endpoints, an entity with no
primary key or no relationship, a data store with no entity, an unguarded decision
branch, a dead-end action, or an unreachable node.

---

## Questions the panel will ask, and the answers

**"Your Level 1 DFD has fifteen data stores. Your ERD has twenty-six entities. Explain."**
Fourteen entities map one-to-one to a store. D8 and D9 collapse into `LAB_USAGE_LOG`
because the Physics and Circuits logs have identical structure and differ only by room;
holding two identical tables would be a normalization defect. The other twelve are master
data, associative entities and line-item children. A Level 1 DFD does not decompose a
composite store into its line items, so `REQUEST_ITEM` and `BORROWING_ITEM` could not
have appeared in Figure 3. The reconciliation table is Table 29.

**"Why is there a STUDENT entity when students have no account?"**
Authentication and identity are different concerns. Section 1.5.4 restricts *login* to
the laboratory head. Section 1.5.1 requires clearance to be raised *against the
accountable student*, and the gap analysis names the absence of any student in the
current workbook as the defect being corrected. A student is a data subject, not a user.

**"Why SESSION? The request already has a date."**
A whole-term request repeats for every session of the term. One row cannot hold many
dates, cannot be conflict-checked per occurrence, and cannot be completed per occurrence.
Table 21 also compares projected consumption against "the sessions remaining in the
term" — without `SESSION` there is nothing to count.

**"Why does APPROVAL have one-to-many with SERVICE_REQUEST? Approval happens once."**
Table 15 states that an expired or already-used token is refused and a fresh notification
issued, and that a non-response is escalated to the Dean. Each of those is an approval
attempt with its own token, issue time and outcome. Collapsing them to one row discards
the audit trail that replaces the physical signature.

**"Why is item_type separate from category?"**
Backlog 12 and Table 17 require the system to bar equipment from ever being marked
consumed. That is a constraint on the type of holding. The prototype's filter chips mix
laboratory, item type and condition into one label — you cannot evaluate a constraint
against that.

**"Where is the Dean in the ERD?"**
`FACULTY.faculty_role`. The Dean is an approver with a different authority scope, not a
different data structure. Modelling a separate DEAN entity with identical attributes
would be redundant.

**"Your ERD has no login table for students."**
Correct, and deliberate. See Section 1.5.4.

**"Why is the chatbot knowledge base an entity?"**
Because D12, D13 and D14 are data stores in our own Level 1 DFD. Dropping them from the
ERD would break the reconciliation between Figure 3 and Figure 14.

**"An activity diagram should not contain system steps."**
It should when the partition is by actor and the system is one of them. Figure 15 is
partitioned into four swimlanes matching the four actors of Figure 1, and the SOMADA
System lane carries the automated steps, consistent with the Actor/System columns already
used in the Flow of Activities of Tables 13 to 27.

---

## Answers you do not have yet — get them before the defense

1. **Is there a source for the student roster?** If the registrar cannot supply one, the
   laboratory head types students in on first use and `STUDENT` becomes
   self-populating. Either answer is defensible; not having an answer is not.
2. **Does one laboratory head cover both Physics and Circuits, or is it two people?**
   §3.1 refers to "the Physics or Circuits laboratory head" in one place and "the Physics
   and Circuits Laboratory head" in another. `SYSTEM_ACCOUNT` currently assumes one
   account. If it is two people, the account is one row per head and every
   `*_by_account_id` becomes meaningful rather than constant.
3. **Are the Chemicals / Reagents entries drawn from stock or written in free text?**
   Modelled as free text, matching Form 3. If they are stock items, `REQUEST_CHEMICAL`
   is deleted and they become ordinary `REQUEST_ITEM` rows.

---

## Week plan

Defense is on or about **16 August**. Today is **9 August**.

| Day | Work | Owner |
| --- | --- | --- |
| Sun 9 | Diagrams generated, model validated | done |
| Mon 10 | Review the data dictionary attribute by attribute against reality. Answer the three open questions above. Correct `model.py` and regenerate. Export final PNGs. | team |
| Tue 11 | Apply paper edits section C — the status enum in three places, the session sentence in §1.5.2, Table 21 preconditions, Table 14 preconditions | writer |
| Wed 12 | Insert Figure 14, Table 29 and the new §4.3.4 with Figures 15–18. Renumber Figures 15–37 to 19–41. Fix the table of contents and §5.2's figure range. | writer |
| Thu 13 | Regenerate prototype placeholder data. Add the student column to the Broken/Loss/Consumed screen. Decide Chemicals/Reagents. | design |
| Fri 14 | Build the deck. Dry run 1 against the question list above. | team |
| Sat 15 | Dry run 2. Freeze. No edits after this point. | team |
| Sun 16 | Defense | — |

**The long pole is Wednesday, not the diagrams.** Renumbering 23 figures by hand in
Google Docs and repairing every cross-reference is a half-day of tedious work with a high
error rate, and a broken cross-reference in the document is the cheapest possible thing
for a panel to find. Do it in one sitting, then read the whole of Section 5.2 top to
bottom checking every figure number against its caption.

**Do not attempt the prototype rework this week.** Adding student numbers, the group
roster and the on-schedule selection to the Figma prototype is Sprint 2–4 work under
Backlog 02, 07 and 10. This defense is on the ERD and the activity diagram. Declaring
those as scheduled is a stronger position than shipping a half-finished form. If you
start Figma work on Thursday you will not finish it, and you will not have rehearsed.
