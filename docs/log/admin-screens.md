# A1 — Admin screens log

Branch: `feat/admin-screens`. Frontend only, per the allowed file list.

## Steps checklist

1. Types, schemas, services — done.
   - `frontend/src/types/admin.ts`: admin employer (summary, document, history,
     detail, decisions), job (row, detail, accommodation, decision), report,
     dashboard counts, admin user, export kinds/ranges, list options.
   - `frontend/src/schemas/admin.ts`: a Zod schema for every response,
     built on the existing `pageInfoSchema`/`pageSchema` shape from
     `schemas/contracts.ts`.
   - `frontend/src/services/admin/http.ts`: one function per endpoint in
     `docs/API_CONTRACT_ADMIN.md`, paths checked against `backend/docs/API.md`
     and the backend admin services (they agree). Uses `apiRequest` from
     `lib/api.ts` (CSRF + idempotency handled there) with a schema per call.
   - `frontend/src/services/admin/index.ts` exports the HTTP functions
     directly — admin always uses the API, no demo data.
   - `frontend/src/services/admin/query-keys.ts` holds every admin query key
     in one place (`adminKeys`) plus `invalidateAdmin`, which invalidates the
     dashboard and each supplied list/detail prefix. Every mutation calls it
     with the lists and counts it changes (employers, jobs, reports, users,
     dashboard).
2. Access — done.
   - `frontend/src/app/admin/layout.tsx`: loading skeletons while the session
     loads; signed out redirects to `/sign-in?next=…`; signed in without the
     admin role shows "This area is for DX Connect staff" with a "GO HOME"
     button and never signs the user out. Admin means the `admin` role
     (`roles.includes("admin")` or active role `admin`).
3. Admin shell — done.
   - `frontend/src/components/admin/admin-shell.tsx` (+
     `admin-account-menu.tsx`, `admin-nav-links.ts`): DX CONNECT logo, ADMIN
     badge, DASHBOARD / EMPLOYERS / JOBS / REPORTS / USERS / EXPORTS links
     (current underlined, Dashboard exact-match), account menu with Sign out,
     menu button folding links below 960px, Escape closes the mobile menu.
4. Dashboard `/admin` — done.
   - Number blocks: employers waiting (`PENDING`), jobs waiting
     (`IN_REVIEW`/`PENDING_REVIEW`), open reports, applications this week
     (sum of this-week by-status), placements this month. Oldest waiting item
     per queue (verification, moderation, reports) with "Review →", deep-linking
     to `/admin/employers?employer=…` / `/admin/jobs?job=…` / `/admin/reports`.
5. Employer verification `/admin/employers` — done.
   - Status tabs (Pending first, then Verified, Changes requested, Rejected,
     Not submitted; default Pending), table on desktop, stacked cards on
     phones, cursor pagination with Load more.
   - Side panel (`employer-panel.tsx`) mirroring the seeker job panel: side
     panel on larger screens, bottom sheet on phones. Business/contact
     fields, documents each opened through their signed `/v1/files/{token}`
     link (prefixed with `API_BASE_URL` when relative), decision history.
   - Actions, all confirmed in a dialog: Approve (note optional), Request
     changes (note required; optional per-document rejection with reason via
     `document-rejection-list.tsx`), Reject (note required), Suspend /
     Reinstate for verified businesses (note required).
6. Job moderation `/admin/jobs` — done.
   - Queue oldest first with employer name and verification status; side
     panel/bottom sheet with every submitted field including accommodation
     (`job-panel-sections.tsx`); Publish (note optional), Request changes
     (note required), Reject (note required), Take down for live jobs (note
     required, shown when the opened job is LIVE).
7. Reports `/admin/reports` — done.
   - Review/listing tabs, Open first (then Resolved/Dismissed filter tabs);
     each report shows the reported item and its total report count.
     Resolve (review: hide/unhide/no action; listing: take down/no action,
     with note) and Dismiss (note), both confirmed. Actions only offered on
     OPEN reports.
8. Users `/admin/users` — done.
   - Email search (submitted to the address), table/cards with roles and
     active/disabled status, Disable/Enable with required note and
     confirmation. Disabling your own account is blocked client-side with a
     message and also rejected by the API.
9. Exports `/admin/exports` — done.
   - From/to date inputs (either may be blank; inverted range is rejected
     client-side) and download buttons for applications, placements and the
     admin action log. Downloads go through `apiRequest` with the session
     and save as `applications.csv` / `placements.csv` / `admin-actions.csv`.
10. Old page replaced — done.
    - `/admin/approvals` now redirects to `/admin/employers`; the old purple
      prototype page and `approvals.css` are deleted.
    - One line in `frontend/src/lib/auth-redirect.ts`: `roleDashboardHref`
      for admins now returns `/admin` (was `/admin/approvals`).
11. States everywhere — done.
    - Loading skeletons (`loading.tsx` per route plus in-page skeletons),
      empty states ("Nothing waiting. Good work."), error states with Retry
      showing the API message (`AdminErrorState` via `getAdminErrorMessage`),
      API rule errors such as 409 surface in the confirmation dialogs, cursor
      pagination with Load more on every list, and mobile layouts (tables
      become cards, panels become bottom sheets) at 390px.

Typecheck was run after every step (`npm.cmd run typecheck` in `frontend/`,
after `npx.cmd next typegen` when new routes were added).

## Pages built

- `/admin` — dashboard counts and oldest waiting items.
- `/admin/employers` — verification queue, detail panel, decisions.
- `/admin/jobs` — moderation queue, detail panel, decisions.
- `/admin/reports` — review/listing report queues, resolve/dismiss.
- `/admin/users` — email search, disable/enable.
- `/admin/exports` — CSV downloads for a date range.
- `/admin/approvals` — redirect to `/admin/employers`.

Shared building blocks in `frontend/src/components/admin/`: shell, account
menu, nav links, side panel, confirmation-with-note dialog, list states,
format/error helpers, employer panel and sections, document rejections,
employer action config, job panel and sections, report row and dialog,
user rows.

## Checks (from `frontend/`)

- `npx.cmd next typegen` — pass.
- `npm.cmd run lint` — pass, no warnings.
- `npm.cmd run typecheck` — pass.
- `npm.cmd run format:check` — pass.
- `npm.cmd run build` — pass; all `/admin` routes built.

No scratch or debug files were created; nothing to delete.

## Code-rule breaks (deliberate, with reasons)

- READ-1 (files about 150 lines or less): `src/types/admin.ts` (about 310
  lines) and `src/schemas/admin.ts` (about 190) exceed it because DOC-5
  requires a TSDoc block on every field of shared types, which inflates both
  files; splitting them would fight the task's specified file locations.
  `src/services/admin/http.ts` (about 300 lines) is kept as one file because
  the task specifies one function per endpoint in that file. The reports
  page client (about 200 lines) keeps its query, mutation and tab wiring
  together for readability.
- READ-1 (components at most 80 lines): the largest page views
  (`ReportsView`, `UsersView`, `EmployersView`, `JobsView`) exceed 80
  non-blank lines because they must call every hook before the first return
  (READ-4) while wiring tabs, infinite queries, mutations and dialog state.
  Row/panel/dialog subcomponents were extracted to stay close to the limit.
- NAME-7 exemption: schema/type fields mirror the API (`pageInfo`, `slug`,
  `disabledAt`, …) as the rule allows for external-API fields.

## Changes needed outside my files (not made)

1. `frontend/src/components/layout/account-menu-dialog.tsx` still links
   admins to `/admin/approvals` (the `Dashboard` group item for non-seeker,
   non-employer active roles). It should send admins to `/admin`, matching
   the `roleDashboardHref` change. Outside my allowed files, so not changed.
2. Backend job statuses differ from the contract's naming: the moderation
   queue filters `IN_REVIEW` (not `PENDING_REVIEW`) and publish moves to
   `LIVE`. The frontend accepts both names, so it works today, but the
   contract/backend naming should be reconciled.
3. "Take down" has no queue path: `GET /v1/admin/jobs` only lists jobs under
   review, so a LIVE job can only be opened by deep link (`/admin/jobs?job=…`).
   The panel implements Take down for LIVE jobs; the backend could add a
   status filter or a live-jobs list if staff need to reach it from the UI.
4. `AdminEmployerDetail` from the backend carries only summary fields (name,
   location, contact person/phone/email, notes, document count) — there is
   no industry, description, address, city/state or website, although
   `EmployerProfile` has them. The panel shows everything the API returns;
   adding the business fields to the detail response would enrich it.
5. Dashboard `oldestWaiting.reports` only considers review reports, not
   listing reports, in the backend service.
6. Document rejection body field is `reason` in the backend schema
   (`documentRejectionSchema`), not `rejectionReason` as the contract table
   implies. The frontend sends `reason`, matching the backend.
7. `GET /v1/admin/users` orders by email ascending in the backend service,
   while the contract says newest first. The frontend displays server order.
