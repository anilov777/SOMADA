# Paper and diagram revision

Revised October 12, 2026 against the paper and the Sprint 1–3 prototype at commit `6640e14`.

## Editable copies

- [Revised Google Doc](https://docs.google.com/document/d/1x0L0KxIaz06a7mJZ6jMFC0NHJoXQ1VnBW8pdDhB1LJE/edit)
- [Revised draw.io file](https://drive.google.com/file/d/1_Mm19I_9R6LnBb6_Ur6111aHX3yj-pel/view)

The original files were preserved. The copies retain the paper's native tables, headings, page settings and academic styling, and the diagrams' editable black-and-white shapes.

The 28 primary draw.io tabs begin with `MAIN -`, including the use case, context, Level 1 DFD, six separate Level 2 process diagrams, full swimlane, ERD, deployment, eight activities and their eight matching sequences. For example, `MAIN - Activity 1 - Log In` pairs with `MAIN - Sequence 1 - Log In`.

Supporting tabs begin with `DETAIL -` for the eleven detail sequences, `LAYOUT -` for five combined or print layouts, and `ALTERNATIVE -` for the alternative equipment activity and its matching sequence. All 46 tabs contain revised diagrams. Print-layout copies explicitly say `(Print Layout)`, and the split swimlane pages say `(Part 1)` and `(Part 2)`. Renaming the tabs preserves their page IDs, order, links and diagram content.

## Coverage

The draw.io copy contains 46 pages. It includes a sequence for each of the nine activity pages: login, account management, reservations, availability, approvals, laboratory questions, equipment borrowing and returns, laboratory administration, and the alternative equipment activity. Eleven detail sequences expand the longer interactions.

All 15 older sequence pages are excluded from the revised copy: ten legacy sequences and five numbered overview sequences. Only the 20 current sequence pages remain: eight `MAIN`, eleven `DETAIL` and one `ALTERNATIVE`. The paper already includes only those current activity and detail sequences, so removing the older draw.io pages does not change its figures.

All nine existing activity pages were revised, as well as the sequences. The revised activity diagrams appear as Figures 12–20 in the paper.

## Sequence style

The 20 current sequence pages use aligned rectangular participant boxes, vertical lifelines and straight horizontal message arrows. Requests are solid and responses dashed. Internal checks appear as short notes; bent self-call arrows and activation bars are removed. Every connector is horizontal or vertical, with no curves or routing points.

The 186 interaction steps from the previous revision remain represented by 154 message arrows and 32 internal notes. The paper's sequence section now uses 28 figure parts instead of 35. The nine revised activity diagrams and all other non-sequence pages are unchanged in this follow-up.

## Source alignment

- Use the full actor names and consistent reservation, inventory, borrowing, clearance and reporting terms.
- Keep return completion separate from clearance settlement. Each item's Returned + Broken + Lost + Consumed quantities must equal Issued; reusable equipment cannot be Consumed. Reject an incomplete return before changing records or stock.
- Require a Completed Borrowing Slip before clearance creation. Head Laboratory checks settlement evidence; Class Representatives view only permitted clearance records.
- Treat the assigned Faculty or Dean decision as final. Staff issue items against Approved reservations.
- Use six DFD processes. Account management is Process 2.0, issue is 5.3, completed usage is 6.2, clearance is 6.3, and Daily Tasks are 6.6.
- Keep Daily Task Records D7 separate from completed Laboratory Usage Logs D11. Reports and forecasts use actual completed usage.
- Identify the chatbot, Inventory Forecast and End-Term Report as planned Sprint 4 features. Keep the paper's two-day advance requirement explicit as a gap in the reviewed prototype.

## Verification and handover

The uploaded draw.io file was downloaded again and matched the checked local file byte for byte. Its page IDs and references were validated, with sequences covering all nine activity pages.

The native paper contains 17 tables and 90 figure images with matching captions, including the two introductory figures. Continued diagrams repeat the appropriate headings and context. PDF review checked every image's margins and matching caption, with no remaining figure placeholders. Native readback also confirmed that text and figures outside the sequence section were preserved.

The copied document retains its native table of contents. It needs a **Refresh** in Google Docs after the heading and pagination changes; browser automation was unavailable because its sandbox helper failed to start. Select the contents list and click its refresh button before final submission.

Local renderers, source snapshots, generated figures and PDF previews remain in ignored folders. This documentation update does not change application behavior.
