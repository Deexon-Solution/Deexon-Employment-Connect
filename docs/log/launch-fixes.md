# Launch fixes (branch `claude/launch-fixes`)

Built on `feature/backend` with PR #4 (`feature/employer-ui`, E2–E4) merged in. The only merge
conflict was `frontend/IMPLEMENTATION_LOG.md`; both sides were kept.

## How it was checked

- Backend: lint, typecheck, format check, build and 141/141 tests (20 files) on a local PostgreSQL.
- Frontend: typegen, lint, typecheck, format check and production build.
- Live: the demo seeker and demo employer were signed in against the running API, and all 13
  screens' replies were parsed with the frontend's own Zod schemas. All 13 parse.

## Seeker side (phase 0)

- `apiRequest` now treats a string body as JSON, so every form sends `Content-Type: application/json`
  (before, forms got 422).
- The request timeout uses `globalThis.setTimeout`, so server rendering of guest pages no longer
  crashes on `window`.
- `GET /v1/me/applications` embeds the full public vacancy (category, accommodation, skills,
  employer), which the applications, offers and dashboard screens need.
- The reviewable placements path is `/v1/me/reviews/reviewable-placements`.
- `GET /v1/me/reviews` sends `employerName`, so the reviews list names the business.
- The public business page loads the business from `GET /v1/employers/:id` (it read an empty
  cache before, so a direct visit showed a 404).

## Employer side (B1–B8, S1)

- B1: `GET /v1/employer/applications/interviews` no longer crashes.
- B2: applicant replies embed the full public vacancy.
- B3/B4: the interviews and offers lists return paged applicants with `application.interview`
  or `application.offer`.
- Scheduling an interview, completing it and making an offer now reply with the applicant, as the
  screens expect. Confirming a placement replies with the applicant and both confirmations;
  confirming twice returns the placement instead of 409.
- B5: `GET /v1/employer/dashboard` (six counts and the attention list; the week is Monday–Sunday in
  Lagos time).
- B6: `GET` and `PUT /v1/employer/me/notification-preferences` (four events, all on by default;
  unknown, repeated or missing events give 422).
- B7: employer reviewable placements are paged placements.
- B8: migration `20261221090000_review_performance` adds `Review.performance`; worker reviews
  require it and return `seekerProfileId`; the list is paged.
- S1: seeded businesses have a state, so the company page loads for them.

## Bugs found while testing

- The interview time was ignored: the server stored only the date. Date and time are now read as
  Lagos time (10:00 in Lagos is stored as 09:00 UTC) and shown back in Lagos time.
- The interview and offer forms send a plain date (`2026-12-23`), which the server refused with 422,
  so scheduling or offering from the screens always failed. Plain dates are now accepted; interview
  notes may be empty, as the form allows.
- Neither side set `Placement.confirmedAt` when both had confirmed, so no real placement ever
  became reviewable. The second confirmation now sets it.
- Employer reviews of workers counted towards the business's public star rating and showed on its
  public page. Only seeker reviews count now.
- A person with both roles could see employer notification settings in the seeker list. Each side
  now reads only its own events.
- Applicant documents sent `kind`; the screens read `type`. Both are sent now.

## Admin screens (A1) merged

`feat/admin-screens` (commit `6cc4adc`, built by OpenCode) is merged in with no conflicts; it only
changed its allowed files. Fixes for the items it flagged:

- `GET /v1/admin/jobs?status=LIVE` lists live jobs (newest first); the jobs page has WAITING FOR
  REVIEW and LIVE tabs, so staff can find a job to take down.
- The admin employer detail sends `business` (registration number, industry, description,
  address, state, website), shown in the employer panel.
- The dashboard's oldest waiting report covers listing reports too and links to the right tab.
- The users list is newest first.
- The account menu sends admins to `/admin`.
- Not changed, because the screens already handle them: `IN_REVIEW` vs `PENDING_REVIEW`, and the
  document rejection field `reason`.

Checked: backend 145/145 tests; frontend lint, typecheck, format and build; all 10 admin replies
from the live API parse with the admin screens' schemas (signed in as the demo admin).

## For the lead

- Run `npx.cmd prisma migrate deploy` (or `npm.cmd run db:migrate`) after pulling, then reseed if
  you want the demo data refreshed.
- Test helpers for the hiring pipeline moved to `backend/tests/pipeline-helpers.ts`.
- Rules broken on purpose: none. Untouched older lines in edited files were left as they were.

## Motion and session hardening (21 Dec 2026)

### Animations (website)
- Shared motion styles in `globals.css`: page fade on navigation, hero entrance, scroll
  reveals, count-up numbers, hover lift, menu/modal/panel/toast entrances, shimmer loaders.
- `components/motion/`: `MotionRoot` (mounted once in the root layout) reveals any element
  with `data-reveal` (or every child of `data-reveal-children`) when it scrolls into view;
  `PageEnter` fades page content in all four shells; `CountUp` counts numbers up.
- Content stays visible when scripts fail, and all movement stops for visitors whose device
  asks for reduced motion.
- Checked on all 49 pages at 1366px and 390px: nothing stays hidden, no page errors.
- Rating pickers and rating displays now use stars instead of squares.

### Sign-in and session hardening (API)
- Every API response sends `Cache-Control: no-store`.
- Signed-in requests that change data must carry the CSRF token. CSRF refusals now use
  `CSRF_TOKEN_MISSING` / `CSRF_TOKEN_INVALID`, so the website's automatic retry works.
- Sign-in checks a decoy password hash for unknown emails, so timing does not reveal
  which emails have accounts.
- Signing in or registering retires the session the browser already held.
- New per-address limit on failed sign-ins (30 a minute). Successful sign-ins no longer
  count towards either sign-in limit.
- New `TRUST_PROXY` setting (set `1` on Render) so visitor addresses are read correctly.
- Tests: `tests/csrf-agent.ts` makes test clients send the CSRF token like the website;
  new `tests/session-hardening.test.ts`. Backend: 150/150.

## Floating navigation (21 Dec 2026)
- New `components/layout/floating-header.tsx`: a rounded bar that sits below the top edge,
  stays on screen while scrolling, and casts a deeper shadow once the page moves.
- New `components/layout/nav-styles.ts`: shared pill links, link track, phone menu panel
  and menu button styles.
- Used by the public, seeker, employer and admin headers. Links are in sentence case; phone
  menus open inside the bar with rounded rows and a full-width sign-out button.
- Sticky side panels moved to `top-28`, and `scroll-padding-top` added, so nothing hides
  under the bar.

## Email must be verified before sign-in (21 Dec 2026)
- Sign-up no longer starts a session; it returns `verificationRequired: true` and the website
  shows "Check your email" for that address, with a resend button.
- Sign-in checks the password first, then refuses unverified accounts with
  `EMAIL_NOT_VERIFIED` (403); the sign-in page offers "Send a new verification link".
- Existing sessions of unverified accounts are dropped.
- Opening the emailed link verifies straight away and goes to sign-in.
- Completing a password reset from the email link also verifies the address.
- Admins made with `npm run admin:create` are verified on creation.
- Tests: `tests/sign-up.ts` signs up, marks the email verified and signs in.

## First live tester fixes (21 Dec 2026)
- Seeker profile saves used PUT; the API only has PATCH /v1/me/seeker-profile. Fixed.
  A check of all 46 website API calls against the API's 119 routes found no other mismatch
  (two dev-only demo calls never appear on the live site).
- Welcome "Your CV" step never uploaded the file; it now uploads through /v1/me/documents.
- Upload boxes said "PDF or Word"; the API accepts PDF, JPG and PNG only. Text, file picker
  and checks now match.
- Profile page labelled a file as the CV only if its name contained "cv"; now a file named
  like a CV or the first document when no CV exists is the CV.
- Shared helpers in `services/seeker/documents`.

## Education history (22 Dec 2026)
- New `EducationEntry` table (institution, qualification, location, start and end month or
  "still studying", details) and `Document.educationEntryId` for certificates that support
  an entry. Migration `education_history` only adds; nothing existing changes.
- API: `GET/POST /v1/me/education`, `PATCH/DELETE /v1/me/education/:id` (deleting an entry
  deletes its documents). Uploads accept `educationEntryId`. Profile and applicant responses
  include `educationHistory`, most recent first; employers get signed links per document.
- Website: new "Education" welcome step and Profile section with add/edit/remove and
  per-entry uploads; employer applicant panel shows education and makes every document
  (CV included) open in a new tab, which it could not do before.
- The old single education text stays readable and still counts for completeness.
- Tests: `tests/education.test.ts` (5). Backend 159/159.
