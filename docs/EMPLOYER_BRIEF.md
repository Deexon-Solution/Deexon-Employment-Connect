# DX Connect: employer screens build brief

For the developer building the employer side of the DX Connect frontend. Read this first, then run the prompts
E0 to E4 in order (one Copilot agent chat each). Source of truth for scope: *Deexon Employment Connects: How the
project is built* (Technical Department, November 2026), sections 2 and 3.

## 1. What you are building

The employer half of the web app: everything an employer does after signing up, on **demo data** (mock services),
built so the real API can be plugged in later without changing screens. The backend and the admin area are being
built by another team at the same time (about 12 days). The landing page, job seeker area, sign-in and sign-up are
being built by the lead on another branch.

**In scope (yours):** business setup and verification status, employer dashboard, post a job (with the required
accommodation section), my jobs, applicants pipeline, interviews, offers, placements, reviews of workers, company
profile, employer settings, switch profile, and the employer services, types and mocks behind them.

**Not yours:** sign-up and sign-in pages (they already route employers to you, see section 6), the landing page,
job seeker pages, public pages, the admin area, the backend.

## 2. Rules from the build plan the screens must respect

1. An employer must be **registered and verified** before a job can go live. Decision: unverified employers can
   create and save drafts, but cannot submit them; the screens say why and link to verification.
2. A job **cannot be submitted without the accommodation section** filled in: provided (yes/no, always answered),
   type (shared/private), cost (free, or deducted from salary with the amount), distance (on site, walking, or km),
   inclusions (meals, utilities, transport, each yes/no).
3. Submitted jobs go to **admin moderation** and go live only after approval. Statuses: Draft, In review, Changes
   requested, Live, Closed. (Admin is another team: in demo mode a clearly labelled development-only "Simulate admin
   approval" control stands in for it.)
4. **Application pipeline:** Submitted → Under review → Shortlisted → Interview scheduled → Interview completed →
   Offer → Placement, plus Not selected, Withdrawn (by the seeker) and Offer declined. The employer moves Under review
   to Offer. Every change is kept in the status history. Allowed moves already live in
   `frontend/src/lib/status-transitions.ts`: use it, never re-implement it.
5. **Interviews** record date, time, mode (video, phone, in person) and notes.
6. **Offers** show role, salary terms, start date and accommodation terms. The seeker accepts or declines.
7. **Placement** is confirmed only when both sides agree. It is a record, never a payment.
8. **Reviews of workers** only after a confirmed placement: rating 1–5, comment, and skills or job performance.
   One review per placement. Any review can be reported.
9. **Two profiles, one email:** a person can hold both an employer and a seeker profile and switch in the account
   menu. A person cannot apply to their own employer's jobs (the seeker side already enforces this).
10. **No payments anywhere.** Never show a fee, price or payment step.

## 3. Decisions already taken

- Applicants view: **stage tabs with a list, and a side panel** for one applicant (the same panel pattern as job
  details on the seeker side). No drag-and-drop board.
- Post a job is a **4-step form** with a **live preview of the dark job card** beside it.
- Employer navigation: top bar like the seeker one: DASHBOARD, JOBS, APPLICANTS, COMPANY, plus a black
  "POST A JOB" button; the rest lives in the account menu.
- No dark mode. No invented numbers, names or quotes; missing facts stay as `[placeholders]`.

## 4. Screens

| Route | Screen | Built in |
|---|---|---|
| `/employer` | Redirects to setup, or to the dashboard | E1 |
| `/employer/setup` | Business setup (3 steps) and submit for verification | E1 |
| `/employer/dashboard` | Needs attention first, then numbers, then recent activity; verification banner | E1 |
| `/employer/jobs` | My jobs, tabs by status | E2 |
| `/employer/jobs/new`, `/employer/jobs/[id]/edit` | Post or edit a job, 4 steps, live card preview | E2 |
| `/employer/jobs/[id]` | One job: summary, moderation note, applicant counts by stage | E2 |
| `/employer/applicants` and `/employer/jobs/[id]/applicants` | Applicants with stage tabs, applicant side panel | E3 |
| `/employer/interviews` | Upcoming and past interviews | E3 |
| `/employer/offers`, `/employer/placements` | Offers sent and their answers; placements to confirm | E4 |
| `/employer/reviews` | Placements to review, reviews written | E4 |
| `/employer/company` | Company profile (what seekers see) and verification documents | E4 |
| `/employer/settings` | Notifications, account, switch profile | E4 |

## 5. Design rules (match the rest of the app exactly)

- Read `docs/design/README.md`. The kit boards `docs/design/boards/Components.dc.html` and `Patterns.dc.html` are
  the only building blocks. There are no employer designs: compose screens from the kit and the existing patterns
  (seeker top bar, page header, filter bar, dark job card, job detail panel and sheet, table, stepper, empty
  states, dialog, toast). Never draw a new kind of component; if one is truly missing, raise it with the lead first.
- Live example of the kit in code: run the app and open `/dev/theme`.
- Editorial and square: paper `#ECEAE4`, ink `#0B0B0D`, card `#141416`, gold `#D4AF37`; Anton for headings
  (capitals), Inter for everything else (labels in 11–12px capitals), the script font at most once per screen.
- One gold button per screen at most; black is the main button; round pill buttons only inside side panels.
- Mobile first: every screen must work at 390px (below 960px the nav becomes a menu button; below 640px one column,
  panels become bottom sheets, tables become stacked rows).
- Accessible: real buttons and links, visible labels on fields, errors in words with an icon, 44px touch targets,
  focus trapped in panels and dialogs, Escape closes them.

## 6. How your part connects to the rest

- Sign-in already sends employers to `roleDashboardHref("employer")` = `/employer`
  (`frontend/src/lib/auth-redirect.ts`). Sign-up with the "Employer" choice will send new employers to
  `/employer/setup` (the lead wires that on the sign-up page).
- New employers (from `/sign-up?role=employer`) arrive at `/employer/setup` with `activeRole: "employer"`, no
  `employerProfileId` yet, and `pendingBusinessName` on the user: prefill the business name from it and create the
  employer profile when setup is submitted. A job seeker who adds an employer profile from settings calls
  `addRole("employer")` (auth context) and arrives at `/employer/setup` the same way.
- Demo users (password `Password123!`, shown on the sign-in page in demo mode):
  `employer@demo.com` (employer only, Abuja Care Network), `both@demo.com` (seeker and employer, Lagos Works Ltd).
- **Shared demo data:** applications, offers and placements already live in the seeker mock store
  (`frontend/src/services/seeker/helpers.ts`, `store`). Employer services must read and write that same store, so
  that an applicant moved to "Shortlisted" by the employer shows as "Shortlisted" to the seeker in the same browser
  session. Add to it; never change how the seeker side reads it.

## 7. Files: what you may and may not change

**Yours to create and change:** `src/app/employer/**`, `src/components/employer/**`, `src/services/employer/**`,
`src/types/employer.ts`, `src/schemas/employer*.ts` (or the project's existing schemas folder), `src/mocks/employer*.ts`,
`docs/API_CONTRACT_EMPLOYER.md`.

**Shared, do not change** (the lead is changing them on the other branch; editing them causes merge conflicts):
`src/components/ui/**`, `src/components/layout/**`, `src/components/vacancies/**`, `src/components/job-filters/**`,
`src/app/globals.css`, `src/app/layout.tsx`, `src/app/seeker/**`, `src/app/(auth)/**`, `src/services/seeker/**`
(except adding to the shared store, as in section 6), `src/types/index.ts`, `src/lib/job-filters.ts`.
If you need a change in one of them, write it down and send it to the lead.

**Allowed small additions to shared files** (list each one in your final report): new fields on the shared mock
store, one new export line in an `index.ts`, and the employer links inside the account menu (E1 says how).

## 8. Git and process

1. The lead pushes branch `feature/dx-ui` first. Start from it: `git fetch origin && git checkout feature/dx-ui &&
   git pull && git checkout -b feature/employer-ui`.
2. Run prompts E0 → E4 in order, each in a **new** Copilot agent chat, with the strongest model available. Approve
   its commands. If it stops early, ask it to continue with the remaining steps and give the checklist.
3. After each prompt: read Copilot's checklist, run `npm.cmd run dev` in `frontend/`, look at the new screens at
   full width and in phone view (browser dev tools, 390px), and send the checklist and screenshots to the lead.
   Do not start the next prompt until the lead says go; fixes are added to the top of the next prompt.
4. Copilot commits after each prompt. Push `feature/employer-ui` at the end of each day. Never push to `dev` or
   `main`; the lead merges through a pull request.

## 9. Definition of done

- Every screen in section 4 works on demo data, at 1440px and 390px, with loading, empty and error states.
- The full demo loop works in one browser session: post a job → simulate admin approval → (as a seeker) apply →
  (as the employer) review, shortlist, schedule and complete an interview, make an offer → (as the seeker) accept →
  both confirm the placement → the employer reviews the worker.
- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run format:check` and
  `npm.cmd run build` pass. No file over about 150 lines, no line over 100 characters.
- `docs/API_CONTRACT_EMPLOYER.md` lists every employer service function with its proposed endpoint and request and
  response shapes, for the backend team.
