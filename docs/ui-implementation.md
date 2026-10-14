# Figma UI implementation

Reference: [SOMADA PROJECT](https://www.figma.com/design/rJMgRGZPToaqEEy2Bk98QK/SOMADA-PROJECT?node-id=142-429).

The laboratory reference uses Inter, navy `#06235e`, gold `#f5be2b`, warm borders `#dabfbf`, muted labels `#846363`, and the light canvas `#f9fbff`. These styles are shared across all six role workspaces. The sidebar keeps each role's authorized routes and uses the reference's compact horizontal brand and bottom logout action. Faculty and Class Representative accounts are managed exclusively through the tabs inside Account Management; the previous sidebar URLs redirect there.

| Reference screen | Figma node | Implementation |
| --- | --- | --- |
| Login | `1:2139` | Two-column campus/brand panel with the user's four role choices before sign-in. Account ID accepts the role's NU email or Student ID. Password help directs users to Head Laboratory. |
| Main Dashboard | `142:2442` | Inventory and request counters, charts from completed returns, latest borrowing record, working quick-access links. |
| Inventory | `142:2872` | Responsive item tiles, category buttons, laboratory/status/search filters, editing, deletion and pagination. |
| Service Request Records | `142:430` | Request cards, subject/section/session metadata, laboratory labels, live decisions and issue actions. |
| Borrower Slip Records | `142:858` | Borrowing cards and links between requests and slips; existing issue and return workflows. |
| Process Return | `142:652` | Existing return modal and validation with the shared dialog, field and action styles. |
| Clearance Forms | `142:3271` | Responsive clearance cards with accountable student, affected item, status and settlement actions. |
| Laboratory / Outcome Logs | `142:1410`, `142:1103` | Warm table panels, generated outcome summaries and animated Usage/Broken/Lost/Consumed tabs. |
| Daily Tasks / Waste Disposal | `142:1714`, `142:3647` | Shared page, table, filter, dialog and action styling around the existing records. |
| Schedule | `142:2640` | Shared page and filter styles around the editable official timetable and live room holds. |

The implementation uses live prototype records instead of Figma's sample names, quantities, charts, and timetable screenshots. It retains the existing data fields and approval rules. Reference-only daily review columns, external reports, and maintenance workflows are not introduced as non-working controls. End-term reporting remains outside the current Sprint 1–3 scope.

Branding, campus imagery, navigation icons, and record metadata icons are downloaded locally in `public/design`. Inter is served locally from `public/fonts` with its license. Temporary Figma URLs and reference screenshots are not runtime assets. Page and tab transitions use a short fade/slide and honor reduced-motion preferences. Page-bottom prototype notes, the login footer, and the sidebar motto are removed; functional form actions and pagination remain available.

The login role chooser follows the supplied four-option screenshot: Class Representative, Faculty, Dean, and Laboratory Personnel, with blue cap/book/shield/flask icons and the supplied access descriptions. The chooser fades out in 360ms before the selected sign-in screen fades in in 420ms, using eased opacity. Screen changes follow animation completion; controls and keyboard focus activate after the incoming fade. Change role reverses the flow and discards credentials. Reduced motion removes both fades, including safe recovery if that preference changes during a transition. Laboratory Personnel groups the three laboratory roles, while authentication still verifies the account's actual role and rejects a mismatched selection before creating a session. Existing API clients may omit the selection and continue to authenticate by credentials.

Instructional captions below Welcome and the selected role are removed. Empty-field, incorrect-password, wrong-role, and connection errors appear as red alert text in reserved space above Account ID. Password help appears in the same space as an informational message. The login regression check samples intermediate opacity frames in both directions and checks error color and placement at desktop and phone widths.

The login Secure Access box is removed. Duplicate introductions above the Head Laboratory dashboard, Account Management, Schedule Management, Inventory Overview, Daily Tasks, Waste Disposal, and Notifications are removed. Panels retain their own content titles, and pages without visible headings have accessible names. Refresh Data, Refresh, and Refresh Requests actions sit inside their content panels across all roles, alongside the relevant creation actions. The overview and inventory pages use bordered containers around their controls and content. Room availability refresh remains inside its existing availability panel.

Account passwords are generated on the server and retained as salted hashes. Head Laboratory receives a one-time credential card with selectable fields and a copy button. The account regression checks create two Faculty and two Class Representative accounts through the browser, log in with each generated password, and verify role-only navigation plus direct URL/API restrictions. Local screenshots and verification reports are ignored by Git; test passwords are kept in private environment configuration.

Live verification passed at [SOMADA on Render](https://somada-laboratory.onrender.com): two newly created Faculty accounts, two newly created Class Representative accounts, and all six supplied fixed test accounts reached their dedicated role dashboards. Generated-password tests covered wrong passwords, restricted dashboards and APIs, account edits, deactivation, and cleanup. Only uniquely named accounts created by the test run were removed. The production build, security/hosting checks, existing transaction suite, visual asset checks, and 390 responsive screens with 12 mobile navigation scenarios also passed.
