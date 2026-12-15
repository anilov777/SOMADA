# SOMADA Laboratory Management

A working Sprint 1–3 prototype for NU Fairview's Physics and Circuits laboratories, using Next.js 16.3.6, React 19.3, TypeScript, and Tailwind CSS v4. Currently being used and is gathering data, will be updated in 2 weeks.

## Run locally

Use Node.js 24 and npm:

```sh
npm ci
```

Copy `.env.example` to `.env.local` and set a different strong password for each role. On Windows, use `Copy-Item .env.example .env.local`. Empty passwords disable the corresponding fixed login. Passwords are never supplied in the repository.

```sh
npm run dev -- --port 3213
```

Open http://localhost:3213. A production build can be run with:

```sh
npm run build
npm start -- --port 3213
```

| Role | Sign-in ID | Private environment variable |
| --- | --- | --- |
| Head Laboratory | headlab@nu-fairview.edu.ph | DEMO_HEADLAB_PASSWORD |
| Faculty | faculty@nu-fairview.edu.ph | DEMO_FACULTY_PASSWORD |
| Class Representative | 2024-1031816 | DEMO_CLASSREP_PASSWORD |
| Dean | dean@nu-fairview.edu.ph | DEMO_DEAN_PASSWORD |
| Physics Staff | physics@nu-fairview.edu.ph | DEMO_PHYSICS_STAFF_PASSWORD |
| Circuits Staff | circuits@nu-fairview.edu.ph | DEMO_CIRCUITS_STAFF_PASSWORD |

Head Laboratory can create Faculty and Class Representative accounts from the two tabs inside Account Management. New passwords are generated on the server, displayed once in a credential card with a copy button for manual handover, and retained as salted password hashes. Account changes and sessions persist until the server restarts.

Choose Class Representative, Faculty, Dean, or Laboratory Personnel before entering credentials. Laboratory Personnel includes Head Laboratory, Physics Staff, and Circuits Staff. The choices and sign-in form fade between screens, waiting for each animation to complete; Change role returns to the choices and clears the form. Errors appear in red above Account ID. The selected category must match the authenticated account, whose saved role determines its dashboard and permissions. Reduced-motion preferences disable the fades.

## Deploy and share

The [Render Blueprint](render.yaml) runs the full application from this private repository and supplies a public HTTPS link for reviewers. Follow the [deployment guide](docs/deployment.md) to connect the repository, set passwords privately, and share the link. The current prototype's data and sessions reset on server restart, including when a Free service sleeps.

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/app` | App Router pages, layouts, and HTTP API handlers |
| `src/server` | Authentication, account seeds, inventory, requests, schedule, and operation stores; every module uses `server-only` |
| `src/features` | Browser components, shared types, form validation, and presentation helpers |
| `src/components` | Shared navigation, icons, dialogs, and dashboard styles |
| `scripts` | Current source, workflow, security, and responsive checks |
| `docs` | Coverage, cleanup record, and security configuration |
| `public` | Public branding assets |

API routes authenticate sessions, validate roles and laboratory ownership, reject cross-origin browser mutations, and return private responses with `Cache-Control: no-store`. Shared account and dialog styles load once from the dashboard layout. Transaction editors load when opened.

The [Figma UI implementation](docs/ui-implementation.md) records the shared design system, local assets, card layouts, live dashboard summaries, and reduced-motion transitions.

Server source belongs in version control so the application can build. API URLs remain visible to the browser; secrets live in server environment variables. See [security configuration](docs/security.md).

## Included workflows

- Six role workspaces, profiles, logout, account creation/editing/deletion, inactive-account checks, and temporary credential handover.
- Official timetable maintenance, room availability, Faculty and Class Representative requests, Faculty/Dean decisions, cancellation, rescheduling, and reservation history.
- Live inventory quantities and overlapping resource holds, including named Additional Items that match existing inventory.
- Issue equipment/materials from approved requests, record actual borrowers, and deduct stock once.
- Return accounting for working, broken, lost, and consumed units; reusable equipment cannot be consumed.
- Usage and outcome logs, student clearance and verified settlement, disposal with structured stock sources, and searchable activity notifications.
- Responsive navigation and layouts for desktop, tablet, and phone.

The chatbot and end-term reporting remain planned for Sprint 4. Inventory forecasting has been removed from the project scope. See [sprint coverage](docs/sprint-coverage.md) and the [latest paper and diagram review](docs/system-alignment-recheck.md).

## Walkthrough

1. Sign in as Faculty and approve `PROTOTYPE-FACULTY-REVIEW` in Request Review.
2. Sign in as Circuits Staff and issue `PROTOTYPE-APPROVED` from Reservation Requests.
3. Process its return, recording one Breadboard returned and one broken; the Resistor Kit may be consumed.
4. As Head Laboratory, create a clearance for an actual borrower, then record verified settlement.
5. As Class Representative, inspect borrowing records, reservation history, and the assigned class's clearance outcome.

`PROTOTYPE-RETURN-DEMO` starts with an ongoing borrowing slip so the return form is immediately available.

## Prototype limits

Records, password hashes, and sessions are held in one server process. Restarting resets them; this is not a persistent or distributed authentication/data service. The calendar uses March 7, 2026 as its reference date; transactions use the actual runtime clock. The fixed Class Representative walkthrough maps to timetable section `CPE22A`; managed representatives use their saved section. Clearance access never expands from a section selected in a request. Account assignment fixtures and timetable fixtures are demo datasets, without a connected university roster.

Unlisted Additional Items require staff review and a matching inventory record before issue. Faculty/Class Representative home summaries retain their sample presentation. No database, email delivery, payment service, university identity provider, or external AI service is connected.

## Verification

```sh
npm run typecheck
npm run build
npm run check:source
npm run check:hosting
```

The source check rejects unreachable modules, checks server/browser imports, and scans current sources and built browser bundles for local passwords and common secret formats. This is a targeted check, not a guarantee that every possible secret format is detectable.

The hosting check reads the configured demo passwords and starts an isolated production server on port 3218. It checks Render/custom public origins, HTTPS proxy sign-in, Secure cookies, private API access, forged-origin rejection, and logout redirects. It does not require a hosting account or browser installation.

Browser checks require Playwright and Chromium. Install local check tools without changing the application lockfile:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run check:prototype
npm run check:security
npm run check:accounts
npm run check:login
npm run check:responsive
```

`PLAYWRIGHT_MODULE` may point to another Playwright installation; `BROWSER_EXECUTABLE` may point to an installed browser. On Windows, an installed Brave browser is used when available; otherwise Playwright's Chromium is used. Checks read passwords from `.env.local` and launch isolated built servers on ports 3214, 3217, and 3216 respectively. `RESPONSIVE_URL` optionally checks an existing server's layouts.

Reports and screenshots are generated under ignored `artifacts/` directories. The local cleanup archive is in ignored `.archive/`: original sources, retired scripts/screens/documents, and earlier captures remain available there. Neither folder is part of a GitHub export.

The account check starts an isolated production server on port 3219 by default. It signs in through the Head Laboratory interface, creates two Faculty and two Class Representative accounts, copies each generated credential, and signs in through the login form. It verifies role-specific navigation, direct URL and API restrictions, password preservation after edits, session revocation for inactive accounts, legacy account URL redirects, responsive credential cards, and reduced-motion transitions. It clears the test clipboard and removes created accounts. Set `ACCOUNTS_URL` to verify an authorized deployed instance instead; this creates uniquely named test accounts there and cleans up only those accounts, including on failure.

The login check starts an isolated production server on port 3220. It checks all four role choices, intermediate opacity frames and completion in both fade directions, red errors above Account ID, removed captions, keyboard focus, cleared credentials on role changes, reduced motion and changes to that preference during animation, phone/tablet/desktop layouts, all six supplied role logins, invalid categories, incorrect passwords, mismatched-role rejection, session preservation, and logout. Set `LOGIN_URL` to verify a deployed instance; this check creates sessions but no accounts or transaction records.
