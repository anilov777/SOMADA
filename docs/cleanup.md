# Cleanup record

Completed October 10, 2026 for the Sprint 1–3 application.

- Moved authentication, account seeds, inventory, requests, schedules, and laboratory operation stores into guarded `src/server` modules.
- Extracted local login passwords into ignored configuration and replaced previously public demo values with new local passwords. No password values are published in source, tests, or `.env.example`.
- Replaced login-based session/record ownership with immutable principals, reserved fixed identities, and salted managed-password hashes.
- Centralized authentication responses, mutation-origin validation, and private JSON caching rules.
- Archived the unused dashboard placeholder, Head Laboratory request implementation, legacy multi-purpose staff page, historical check/publishing scripts, stale feature notes, private source documents, and earlier generated captures. Original sources are also backed up locally.
- Simplified Staff inventory to the active inventory workflow and removed 31 obsolete staff CSS rules. TypeScript now rejects unused locals and parameters.
- Split transaction editors, record tables, and operation selectors from the operations page. Editors load on demand; editor keys use stable record IDs.
- Replaced repeated inventory searches with lookup maps, aggregate resource holds across named/catalogue aliases, use live stock for restocked items, omit image payloads from operational/availability DTOs, and avoid cloning already copied records twice.
- Replaced disposal source matching in free text with explicit borrowing-slip IDs; reused strict calendar-date parsing for tasks.
- Moved shared dashboard styles into the dashboard layout, preserved mobile table header associations, and completed log-tab keyboard/panel semantics.
- Removed client-side account seeds, added account/catalogue read failure handling, preserved busy-dialog error feedback, and made activity search/laboratory filters work.

## Validation

- Production build and TypeScript checks passed.
- Source/import and browser-bundle checks passed, with no unreachable source modules or configured passwords in browser JavaScript.
- Six-role route/workflow check passed, including approval, issue/return stock, invalid transaction rollback, clearance, disposal, tasks, cancellation/rescheduling, account provisioning/deactivation, and responsive bounds.
- Responsive check passed: 403 screen checks and 12 mobile navigation scenarios.
- New HTTP/browser regressions passed for identity, role isolation, record ownership, private caching, mutation origins, restocked catalogue items, named item stock budgets, disposal sources, invalid task dates, assignment visibility, notification filters, keyboard tabs, and failed-save dialogs.

The archive and test captures remain local and ignored. The application's documented single-process prototype limits remain. These checks do not constitute a full penetration test or screen-reader audit.
