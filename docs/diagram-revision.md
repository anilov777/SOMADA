# Paper and diagram revision

The [six-sequence alignment review](sequence-alignment-review.md) records fresh deployed browser/API tests and adds corrected `SEQ-01`–`SEQ-06` tabs to the original draw.io file. All 44 existing pages, including the user's newer DFD and ACT 2 edits, are preserved. The original now has 50 tabs. ACT 1/ACT 5 corrections and the remaining prototype/planned-feature gaps are listed in that review.

The [October 15 original DFD wording update](dfd-wording-update.md) applies 118 approved label changes only to the original Context, Level 1 and Level 2 DFD tabs. The three tab names are marked with `*`; shapes and connector routes are preserved. The revised copy, papers and application are unchanged in that follow-up.

The latest [project-wide feature removal](feature-removal.md) updates both original links and both revised copies. The current proposed schema has 18 tables, 146 typed fields and 36 relationships. The dated revisions below are historical; their earlier counts and source hashes describe those snapshots.

The [October 15 alignment review](system-alignment-recheck.md) supersedes the earlier files and scope statements below. It starts from the user's latest original 42-tab diagram file and paper, revises only the 20 requested tabs, and removes inventory forecasting from the project scope. The dated material below records earlier work; its planned-forecast statements are obsolete.

Revised October 14, 2026 against the paper and the Sprint 1–3 prototype at commit `6640e14`.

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

The 20 current sequence pages use aligned rectangular participant boxes, vertical lifelines and horizontal messages between participants. Requests are solid and responses dashed. Following the October 14 notation update, the six main pages containing messages use system and database activation bars. Their internal processing boxes are replaced by labeled self-messages with nested activations. Self-messages use horizontal and vertical segments without curves. The two main reference-only overviews retain their `ref` frames, and the twelve detail and alternative sequences retain their earlier note-based presentation.

The 186 interaction steps remain represented by 165 message arrows and 21 internal processing notes after the main-sequence notation update. The paper's sequence section retains its earlier 28 figure parts instead of 35; its images were not replaced during the October 14 draw.io update. The nine revised activity diagrams and all other non-sequence pages are unchanged in this follow-up.

### Main sequence activation bars

Updated `MAIN - Sequence 1 - Log In`, `MAIN - Sequence 2 - Manage Accounts`, `MAIN - Sequence 3A - Reservations`, `MAIN - Sequence 3B - Availability`, `MAIN - Sequence 3C - Request Approval`, and `MAIN - Sequence 4 - Laboratory Questions` in the revised draw.io file linked above. Their 44 existing messages between participants are preserved. Eleven processing descriptions now label self-messages instead of wide rectangular note boxes. Nineteen activation bars show system processing and database request/reply intervals, with eleven smaller nested bars for self-messages. Message ends attach to the native activation shapes. Guard labels wrap clear of those bars, and spacing accommodates the self-messages without overlapping later messages or frames.

This follows the [draw.io sequence notation guide](https://drawio-app.com/blog/create-uml-sequence-diagrams-in-draw-io/): activation rectangles indicate execution on a lifeline, solid messages denote calls, dashed messages denote returns, and interaction frames retain their branch or reference meaning. The existing equipment and administration main pages retain their reference-only overview notation.

All existing wording, participant names, guards, reference titles, original cell IDs, page IDs, names and order are preserved. The other 40 pages, including the two reference-only main pages, all detail and alternative sequences, and all non-sequence diagrams, retain their complete original page content byte for byte. Every affected page was rendered with draw.io and visually checked. Native validation checked unique IDs, valid references, message endpoints, preserved wording and the absence of the eleven processing boxes. The uploaded file was downloaded again and matched the checked local file byte for byte (SHA-256 `8087caf155454fc9c6bbfc22bd94c2002e52adc4eca43f088b1889e53f743ee7`). Snapshots, the local transformation and previews remain in ignored `artifacts/sequence-activations-20261014/`. The paper and application were not changed.

## Source alignment

- Use the full actor names and consistent reservation, inventory, borrowing, clearance and reporting terms.
- Keep return completion separate from clearance settlement. Each item's Returned + Broken + Lost + Consumed quantities must equal Issued; reusable equipment cannot be Consumed. Reject an incomplete return before changing records or stock.
- Require a Completed Borrowing Slip before clearance creation. Head Laboratory checks settlement evidence; Class Representatives view only permitted clearance records.
- Treat the assigned Faculty or Dean decision as final. Staff issue items against Approved reservations.
- Use six DFD processes. Account management is Process 2.0, issue is 5.3, completed usage is 6.2, clearance is 6.3.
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

## Additional editable ERD in the user's draft file

Added [MAIN - ERD - Proposed Database](https://app.diagrams.net/#G1gZt00Fr8-utGbHrIezh5zgu6ogWSw7Zj#%7B%22pageId%22%3A%22somada-erd-proposed-20261013%22%7D) to the user's `SOMADA Diagrams - Light PNG Copy.drawio` file. This is a separate file from the earlier 46-tab revised copy. Its original 19 tabs, including the incomplete `Page-19` ERD, retain their names, IDs, order and content. The file now contains 20 tabs.

The new proposed database design uses the draft's native draw.io swimlane tables and individually editable field rows. Its 31 tables contain 200 fields and 60 relationships attached to their key rows. Borders, text and connectors are black, with straight horizontal and vertical connector segments and crow's-foot relationship markers. Tables are arranged on a large canvas for editing and zooming.

The model links account roles and profiles to one account identity, records student borrowers without requiring login accounts, and separates official class schedules from reservations. Requested items and students belong to their reservation; actual issued items and borrowers belong to their Borrowing Slip. Clearance identifies the affected item and student from the same Completed Slip. Completed usage is recorded once per slip, and disposal can identify a broken returned item. Approved Laboratory Information and Chat History are marked as planned Sprint 4 records. Reports and forecasts are derived from completed usage and inventory.

The diagram includes plain-language key definitions and rules for approval routing, return quantities, clearance, uniqueness and linked records. It is a proposed relational design for the paper and system flows; it does not claim that the prototype's in-memory records are already stored in these database tables. The existing paper and application code were not changed.

Validation checked every original tab against the source, unique cell IDs and valid references, native editable table rows, fitting field labels, non-overlapping tables, and connector routes around table boundaries. The new tab was rendered with draw.io and inspected at full layout and detail scales. The uploaded file was downloaded again and matched the checked local file byte for byte (SHA-256 `d8a8e76cd35c24b7677d76638f8d1f352c608670a055b30af68adc2a04edbfcb`). Source snapshots, the local generator and previews remain in ignored `artifacts/erd-new-tab/`.

### Compact ERD layout

Rearranged the same `MAIN - ERD - Proposed Database` tab around `reservations`, with `borrowing_slip_records` directly below it. These central tables receive their FK connections on the left and supply their PK connections on the right. Related account, schedule, request, issued-item and follow-up tables sit around them. Table widths now fit their field labels, the explanatory notes occupy a compact footer, and straight black connectors use clear gaps at crossings.

The rendered canvas area is 43.9% smaller and the total routed connector length is 34.8% shorter than the initial ERD layout. All 31 tables, 200 field labels, 60 relationships, page IDs and the other 19 tabs are preserved. Native rows and attached connectors remain editable. Checks verified table spacing, fitting labels, horizontal and vertical segments, central connection directions and unchanged relationship endpoints; draw.io render review checked the complete layout and central table details. The uploaded revision matched its downloaded readback (SHA-256 `6b0a117fb74c29e9d91d9110bd70927dffdea034ba07e01d446f254cbf9544b6`). Local layout tools and previews remain in ignored `artifacts/erd-compact/`.

### Previous grouped ERD layout (superseded)

The October 14 follow-up replaces the compact presentation in the same tab with six framed sections: Accounts and Students, Reservations, Borrowing and Returns, Classes and Laboratory Schedule, Inventory and Laboratory Tasks, and Completed Usage and Clearance. Reservations remains the central main transaction. Additional space between tables and routing lanes makes the individual connectors easier to follow. All borders, text and orthogonal connectors remain black, with visible gaps at crossings.

Shared keys appear in 24 dashed reference boxes, each labeled with its table name and the section containing the full table. These are repeated views of existing keys, not additional database tables. Each of the 60 relationships connects to the appropriate full or reference key within its section, so no connector leaves a section frame or the overall diagram boundary. The full model still contains the same 31 tables and 200 field rows. Native containers allow a section's tables and connectors to move together, and every row remains editable.

Checks verified unchanged full-table and field labels, all logical relationship endpoints, unique cell IDs, valid references, fitting labels, table spacing, straight connector segments and routes within section boundaries. Draw.io rendering was reviewed as a complete page and at detail scale. Existing explanatory notes and record rules are retained in the footer. The other 19 tabs are preserved, and the uploaded file matched its downloaded readback (SHA-256 `09adbd4fae03279f53dc1a938b780c6c6953450be324c39577afd58e6979559f`). Local source snapshots, layout tools and previews remain in ignored `artifacts/erd-clear-layout/`.

### Continuous ERD format restored

At the user's request, restored the older continuous ERD presentation in the same `MAIN - ERD - Proposed Database` tab. Each of the 31 original tables appears once, with all 60 connectors running directly between its actual PK and FK rows. Section frames, repeated reference boxes and their labels are removed. The 200 field labels, original table and field IDs, relationship endpoints, explanatory notes and other 19 tabs are preserved.

The cleanup aligns the native table shapes in five columns, uses consistent 360-pixel table widths, and keeps Reservations in the middle with the Borrowing Slip below it. Straight black connector routes use lanes spaced 24 pixels apart for vertical segments and 30 pixels apart for horizontal segments, with visible gaps at crossings. All routes stay inside the 3200-by-2900 page with margins and avoid table and label interiors. Every table, individual row and attached connector remains editable.

Checks verified fitting labels, table spacing, unique IDs, valid references, all direct relationship endpoints, orthogonal segments and route bounds. Draw.io render review checked the complete diagram, central tables, right-hand records and footer. The uploaded file matched its downloaded readback (SHA-256 `2cdae6d780c3148af9ee6eadc58cbb170c56b82342565745daadf27936b3dcda`). Local sources, layout tools and previews remain in ignored `artifacts/erd-classic-clean/`.

### Transfer to the user's existing diagrams and data-store review

On October 14, copied the same editable proposed ERD into the user's [existing diagrams file](https://drive.google.com/file/d/1_tkk8Hjre-QkEIqz7UFSlidJl18cXNfh/view?usp=drivesdk) as tab 42, `MAIN - ERD - Proposed Database`. All 41 original tabs and the copied ERD page retain their complete page content. Rendering and downloaded readback verified the transfer. The source file is unchanged.

The [data-store correspondence review](erd-dfd-correspondence.md) maps the 31 tables, including linked and lookup tables, to the supplied DFD stores. Every shown store has corresponding ERD tables. The saved DFDs still combine Reservations and Approvals under D2, although those ERD tables are separate. These findings were recorded without changing the DFD pages, proposed schema, application or paper.

### Simplified Sprint 1-3 ERD (earlier revision)

On October 15, simplified the proposed ERD in the user's existing 42-tab diagrams file to **18 tables, 150 editable fields and 36 relationships**. Fixed lookups become fields with values/examples shown, subject details move into classes, and faculty/staff/representative profiles move into accounts. Approved Laboratory Information and Chat History are removed as planned Sprint 4 tables. Completed usage becomes a view over slips and issued items instead of two duplicate tables.

The same tab name, ID and position are retained, with all other 41 pages preserved byte for byte. Native rows and direct PK-FK connectors remain. Routes were computed locally and checked for table crossings; official draw.io Desktop renders were reviewed at full-page and detail scales. See [simplification details](erd-simplification.md) and the updated [DFD correspondence](erd-dfd-correspondence.md). Sources, tools, validations and previews remain in ignored `artifacts/erd-simplification-20261015/`. The earlier source file, paper and application code are unchanged. The uploaded file was downloaded again and matched the validated local file byte for byte (SHA-256 `47902f722ad244d3d51802f7fd5436a085f908aad114ccf5108c91c5b60d9819`).

### SQL type notation and direct store correspondence (earlier revision)

The user's October 15 clarification replaces example/choice values with parenthesized SQL types and displays only PK/FK key markers. The ERD now contains **19 tables, 153 typed fields and 37 relationships**. Every in-scope numbered DFD store has a matching main table identified in its header. Reservations and Approvals remain separate; no new DFD store number is invented. D11 Laboratory Usage Logs is restored as a minimal log containing its PK, a completed-slip FK and completion timestamp; item details reuse the existing borrowing rows. Sprint 4 tables remain excluded.

The latest source includes the user's removal of several notes; those edits remain preserved. Existing table positions/cardinalities and all 41 other pages are retained. Field types, PK/FK-only labels, main-store mappings, references, label fit and local routes passed validation, and official draw.io Desktop renders were visually reviewed. See [current design](erd-simplification.md) and [store mapping](erd-dfd-correspondence.md). Local evidence remains in ignored `artifacts/erd-types-20261015/`.

The uploaded file was downloaded again and matched the validated local file byte for byte (SHA-256 `cc9dbf23c0582e4a5c94f8da9c3e6dffd3f197ef3cb441d7fd4bc4080f5ef708`).

### ERD readability and connector cleanup (earlier revision)

The October 15 follow-up removes data-store subtitles from every table header, increases header/field fonts to 22/18 points, borders all 153 field rows and orders each table as PK, FKs, then other fields. Table gaps are reduced from an average of 218.8 pixels to 74 pixels. Busy primary keys use separate endpoint positions rather than stacked symbols; all 37 relationships retain their endpoints and cardinalities, with enlarged crow's-foot markers and protected approach space. Connector routes have no shared segments and maintain at least 10 pixels between parallel lines.

Checks cover all 19 tables and 153 typed rows, references, order, borders, fonts, label fit, table spacing, endpoint clearance, all 37 connector routes and the actual exported SVG paths. Full-page and detailed draw.io renders were visually reviewed. The same tab ID/name/order and all other 41 pages are preserved. The [current design](erd-simplification.md) and [DFD correspondence](erd-dfd-correspondence.md) retain the data-store mapping without adding it beneath the table names. Local sources, routing tools, previews and validations remain in ignored `artifacts/erd-readability-20261015/`.

The uploaded file was downloaded again and matched the validated local file byte for byte (SHA-256 `33b20da7a6c5ce672133b4d455d85ef7d2ef3bd6c19388823872241269dcf0b4`).

### ERD connector traceability (earlier revision)

The latest original ERD retains 18 tables, 146 typed rows and 36 relationships after feature removal. The connector revision moves the account table nearer the records that reference it, gives every wire matching R01-R36 badges at both ends, and uses destination colors for wires and table headings. Hovering over either badge names its exact PK and FK. The [relationship reference](erd-relationships.md) lists all pairs.

Compared with the latest original diagram, crossings decrease from 194 to 66 and connector length from 61,719 to 45,357 pixels. PK/FK ordering, large fonts, row borders, every field/type and every cardinality are retained. Validation checks all 72 native badges, tooltips, spacing, marker clearance and exported routes, with no overlapping badges or shared segments. Official draw.io rendering was reviewed at full-page and detail scales. The same proposed-page identity and all other 42 raw pages, including the approved DFD wording changes and the new swimlane page, are preserved. This update applies to the original linked ERD; the separate revised copy retains its earlier connector layout. Evidence remains in ignored `artifacts/erd-traceability-20261015/`.

The uploaded original was downloaded again and matched the validated local file byte for byte (SHA-256 `2e49f6cce4f0d831405f7a0a8a160437a082d1ad0bacaf5d9a6b51a09dbbfa7c`).

### Monochrome ERD connectors (current)

At the user's request, removed all 72 matching relationship ID badges and all destination colors from the original proposed ERD. Text, row borders, table headings and connectors are black, with white table fills. The revised table layout and all connector routes remain unchanged, along with the 18 tables, 146 typed fields, 36 relationships, SQL type labels, PK/FK ordering, enlarged fonts and crow's-foot cardinalities. The [relationship reference](erd-relationships.md) now lists PK-FK pairs without matching IDs.

Validation compares every retained cell and geometry with the latest source. The same page identity/order and all other 42 raw diagram pages are preserved. Official draw.io PNG/SVG exports were generated and visually reviewed. Sources, validation and renders remain in ignored `artifacts/erd-monochrome-20261015/`.

The uploaded original was downloaded again and matched the validated local file byte for byte (SHA-256 `8a327ec8a9ff0cd436ffa508d568df47c42d4753dc155c49dea5a565e083f0a9`).
