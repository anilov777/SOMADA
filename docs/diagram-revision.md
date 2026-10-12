# Paper and diagram revision

Revised October 13, 2026 against the paper and the Sprint 1–3 prototype at commit `6640e14`.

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

## Agile methodology

Figure 1 on page 8 introduces a project-specific Agile Methodology. The authors' illustration follows the planning, repeated development and feedback structure of the earlier figure. Its seven steps are Understand Needs, List System Features, Plan the Next Cycle, Design and Build, Test and Correct, Review with Users, and Update the Plan. It includes a brief team progress check, a working version and a feedback path to the feature list.

The descriptions explain each step's work and result and retain the three academic terms. The user removed the four Development Cycle feature descriptions so that the feature assignments can be presented later as Sprints in the Product Backlog section. Planned user review is described as future work. The current-status paragraph preserves the planned Sprint 4 features and the prototype's unimplemented two-day advance requirement.

The existing Product Backlog, User Stories, Sprint and Acceptance Criteria labels remain. The Figure 1 follow-up preserves the user's current native document body, including all text and formatting, apart from the replaced image ID. The other 89 figure images match the PDF taken immediately before this correction by pixel hash. The draw.io file remains the verified 46-tab version linked above.

The methodology was prepared with reference to the official [Agile principles](https://agilemanifesto.org/principles.html) and Agile Alliance explanations of [iterative development](https://agilealliance.org/glossary/iterative-development/) and [incremental development](https://agilealliance.org/glossary/incremental-development/). The figure is an original adaptation for this project.

The 4 → 5 → 6 → 4 loop now uses thinner horizontal and vertical segments with open arrowheads, following the activity diagrams' `orthogonalEdgeStyle`, `endArrow=open` and `endFill=0` format. Each arrowhead stops short of its target box, so box borders cannot cover its tip. All figure borders, connectors, arrowheads and text are now black (`#000000`). The figure's labels, positions, dimensions, background fills and surrounding paragraph styles are preserved.

## Verification and handover

The uploaded draw.io file was downloaded again and matched the checked local file byte for byte. Its page IDs and references were validated, with sequences covering all nine activity pages.

The native paper contains 17 tables and 90 figure images with matching captions, including the two introductory figures. Continued diagrams repeat the appropriate headings and context. PDF review checked every image's margins and matching caption, with no remaining figure placeholders. Native readback also confirmed that text and figures outside the sequence section were preserved.

The copied document retains its native table of contents. During the earlier methodology revision, its 24 entries were synchronized through the Docs API and ten obsolete entries were removed. An explicit page break before Project Context preserves its original placement on page 3 after the contents list was shortened. The latest figure correction preserves the user's current 135-page layout and all PDF text. Visual review confirms that the three loop arrowheads are unobstructed in the paper, and every figure remains within the page margins.

Local renderers, source snapshots, generated figures and PDF previews remain in ignored folders. This documentation update does not change application behavior.
