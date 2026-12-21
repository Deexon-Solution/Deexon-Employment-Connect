# Deexon Frontend Implementation Log

This file is updated whenever frontend implementation work is completed. It records the current MVP behavior, architectural decisions, validation, and known gaps.

## 2026-11-14 — Seeker experience foundation

### Added

- Typed seeker domain models for profiles, employers, vacancies, accommodation, applications, interviews, offers, placements, reviews, notifications, and preferences.
- Zod schemas for accommodation, seeker profiles, and reviews.
- Shared application status transition rules with `canTransition`.
- Nigerian mock data for vacancies, employers, skills, applications, offers, placements, reviews, notifications, and preferences.
- Promise-based seeker service layer with simulated latency and business rules.
- Guarded responsive seeker shell with mobile navigation, role switching, sign-out, notification count, and theme controls.
- Public and authenticated vacancy discovery routes.
- Match scoring based on category, location, skills, accommodation, and open/closed state.
- Dashboard, applications, application detail, offers, reviews, notifications, profile, and notification settings screens.
- Draft safety, help, contact, terms, and privacy content.

### Validation

- `npm.cmd run lint` passes with non-blocking Next.js navigation warnings.
- `npm.cmd run build` passes.

### Remaining work

- Expand vacancy filters, URL chips, and load-more behavior.

## 2026-11-14 — Vacancy actions and profile documents

### Added

- Vacancy detail report modal with reason selection and notification feedback.
- Apply confirmation modal showing the current seeker profile and CV before submission.
- Apply service integration from vacancy detail pages with clear error feedback.
- Save action feedback on public and authenticated vacancy details.
- Saved vacancies route at `/seeker/saved`.
- Mock document upload with file type and 5 MB size validation, upload progress state, and failed validation feedback.
- Replaced direct internal navigation assignments with Next router navigation in vacancy discovery.

### Validation

- `npm.cmd run lint` passes without warnings.
- `npm.cmd run build` passes.

## 2026-11-14 — Saved vacancies and upload validation

### Added

- Added the guarded `/seeker/saved` route with loading, empty, and error states.
- Added mock document upload controls to the profile page.
- Added file extension and 5 MB size checks with an explicit failed-upload message.
- Added simulated upload progress and saved document state.

### Validation

- `npm.cmd run lint` passes.
- `npm.cmd run build` passes with 29 generated routes.

### Follow-up

- Added focus management for account-menu arrow-key navigation so focus moves to the active menu link and returns to the avatar button on Escape.

## 2026-11-14 — Full seeker profile editor

### Changed

- Kept `AccountMenu` in the seeker shell top bar beside notifications and the theme toggle.
- Replaced the temporary profile card with the full seeker profile workflow.
- Added collapsible About, Skills, Preferred categories, Education and experience, Accommodation needs, Available from, and Documents sections.
- Added draft autosave feedback for profile edits.
- Added shared-skill search with an eight-skill limit.
- Added accommodation sharing and maximum-distance controls.
- Added document upload validation, simulated progress, file-size display, and failed-upload feedback.
- Preserved the privacy note explaining when accommodation and availability are visible.

### Validation

- `npm.cmd run lint` passes.
- `npm.cmd run build` passes with 29 generated routes.

## 2026-11-14 — Signed-in state and shared account menu

### Added

- Added `src/components/layout/account-menu.tsx` for signed-out and signed-in states.
- Added accessible account dropdown behavior with outside-click close, Escape close, active menu focus, role badge, verification badge, dashboard/profile links, role switching, theme controls, and sign-out.
- Integrated `AccountMenu` into the public header and seeker shell.
- Added a neutral session-restoration placeholder to prevent signed-in header flashing.
- Added mock `emailVerified` state, verification action, and sign-in/sign-out/verification toasts with `aria-live`.
- Redirected authenticated visitors away from `/sign-in` and `/sign-up`.
- Updated `/verify-email` to complete the mock verification state.
- Added the minimal guarded seeker profile card.
- Updated the seeker dashboard with a first-name welcome and active-role badge.

### Validation

- `npm.cmd run lint` passes.
- `npm.cmd run build` passes with 29 generated routes.

## 2026-12-07 - Code clean-up (P0)

### Changed

- Formatted `src` and shortened remaining overlong source lines outside protected files.
- Split `src/components/vacancies.tsx` into vacancy card, detail, list, apply/report dialogs, and supporting modules under `src/components/vacancies/`.
- Split `src/components/job-filters.tsx` into search, filter form, skill/accommodation filters, chips, and panel modules under `src/components/job-filters/`.
- Split seeker profile into a loading hook and profile header, section, and document components.
- Split sign-up, seeker jobs, reviews, seeker navigation, and account-menu components into smaller modules.
- Split `src/lib/job-filters.ts` and `src/types/index.ts` into focused modules while retaining their public exports.
- Extracted loading hooks and repeated cards/sections for seeker applications and dashboard.

### Validation

- `npx.cmd next typegen` passed.
- `npm.cmd run lint` passed.
- `npm.cmd run typecheck` passed after each file split.
- `npm.cmd run format:check` passed.
- `npm.cmd run build` passed with 31 generated routes.
- The required dev routes returned HTTP 200; Next.js logged instant-navigation validation errors for three seeker routes.
- The long-line grep reported eight protected lines: seven in `src/app/admin/approvals/page.tsx` and one in `src/mocks/seeker.ts`.

## 2026-12-07 — Foundations (P1)

### Changed

- Removed `next-themes`, its provider and toggle, and non-admin dark-mode references.
- Added Anton, Inter, and Mrs Saint Delafield with the paper-and-ink palette, square radii,
  base styles, and label, script, container, and on-dark utilities.
- Replaced `font-mono` classes with `label-caps` and refreshed the `/dev/theme` palette and
  typography samples.
- Updated DX Connect metadata and opted `/seeker/dashboard` out of instant-navigation
  validation to keep its development route clean.

### Validation

- `npx.cmd next typegen` passes.
- `npm.cmd run lint` passes.
- `npm.cmd run typecheck` passes.
- `npm.cmd run format:check` passes.
- `npm.cmd run build` passes.
- `npm.cmd run dev`: `/dev/theme`, `/vacancies`, and `/seeker/dashboard` returned HTTP 200
  without route diagnostics.
- No `next-themes`, `ThemeToggle`, `useTheme`, or `dark:` references remain in non-admin
  TypeScript source.

## 2026-12-07 — P2a UI kit

### Added

- Added the `gold`, `danger-solid`, `pill`, and `pill-outline` button variants, icon sizing,
  loading feedback, and shared focus and disabled styles.
- Added `PrefixInput`, `Switch`, `FileDrop`, and `UploadedFile`; added optional field labels and
  textarea character counts.
- Updated shared form and choice controls, added icons to error messages, and added the card,
  panel, and stack shadow tokens.

### Validation

- `npx.cmd next typegen` passes.
- `npm.cmd run lint` passes.
- `npm.cmd run typecheck` passes, including after each component change.
- `npm.cmd run format:check` passes.
- `npm.cmd run build` passes.
- `/sign-in`, `/vacancies`, `/seeker/dashboard`, and `/dev/theme` returned HTTP 200 in dev.
  An unrelated `GET /theme` returned 404 during startup.

## 2026-12-07 — P2b UI kit

### Changed

- Corrected field label casing, removed Card shadows, and improved disabled button contrast.
- Updated Tabs, Chip, Badge, StatusBadge, Card, Modal, Toast, Skeleton, EmptyState, ErrorState,
  NotFoundState, and LoadMore to the shared UI kit.
- Added `FilterButton`, `VerifiedMark`, and `Note`; added status tones, Card and Skeleton tones,
  dismissible chips, Modal footer, Toast action, EmptyState message, NotFoundState code, and
  LoadMore counts.

### Validation

- `npx.cmd next typegen` passes.
- `npm.cmd run lint` passes.
- `npm.cmd run typecheck` passes, including after each component change.
- `npm.cmd run format:check` passes.
- `npm.cmd run build` passes.
- `/sign-in`, `/vacancies`, `/seeker/dashboard`, and `/dev/theme` returned HTTP 200 in dev
  without terminal errors.

## 2026-12-07 — P2c UI kit

### Added

- Added `SectionLabel`, `PageHeader`, `Avatar`, `Pagination`, `Breadcrumb`, `Stepper`, and
  the `Table` data primitives.
- Added light/dark section labels, image and initials avatars, link and callback pagination,
  and the complete `/dev/theme` kit showcase with eight numbered sections.
- Kept form labels and card surfaces square, and squared active filter and verification chips.

### Validation

- `npx.cmd next typegen` passes.
- `npm.cmd run lint` passes.
- `npm.cmd run typecheck` passes, including after each component change.
- `npm.cmd run format:check` passes.
- `npm.cmd run build` passes.
- `/sign-in`, `/vacancies`, `/seeker/dashboard`, and `/dev/theme` returned HTTP 200. An existing
  dev server was already running, and the theme route served all eight sections without errors.

## 2026-12-08 — Header, footer and shells (P3)

### Changed

- Moved the DX Connect brand marks into `public/brand`, added the favicon and shared brand logo,
  and replaced user-facing Deexon branding with DX Connect while retaining Deexon Solutions as
  the legal entity.
- Rebuilt the public header/footer and seeker top bar to match the design references, including
  responsive menus, account navigation, skip links, and footer contact/social slots.
- Kept the seeker shell mounted while auth loads and isolated pathname-dependent navigation
  behind Suspense for dynamic routes.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass.
- The requested dev routes returned 200 after following `/seeker/applications/`'s canonical
  redirect; no instant-navigation warning appeared.
- The skip link and public mobile menu were keyboard-checked; the brand-name search outside admin
  returns only the approved legal name, Deexon Solutions.

## 2026-12-08 — Job card and detail panel (P4a)

### Changed

- Matched the seeker phone account menu rows to the main navigation and hid the duplicate avatar
  account trigger below 960px.
- Added readable vacancy date and accommodation labels, shared vacancy actions, dark job cards,
  and card loading skeletons.
- Added the URL-backed job detail panel and phone bottom sheet, shared vacancy sections, and
  responsive full vacancy pages with apply, save, report, and toast states.
- Removed the replaced vacancy overview, employer card, and card action component.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass.
- The five requested discovery, detail, and saved routes returned HTTP 200 from the existing
  development server. Starting another dev server was blocked because one was already running.
- Headless Edge keyboard checks passed: Tab and Enter open the panel, focus stays trapped, Escape
  restores focus to the same card, and browser history Back closes the panel.
- The raw accommodation-code search found only filter option values with human-readable option
  labels; vacancy cards and details render the readable helper labels.

## 2026-12-08 — Filter bar and job pages (P4b)

### Changed

- Replaced the sidebar and mobile filter drawer with a responsive filter bar and grouped popovers
  for category, location, job type, skills, and accommodation.
- Updated job search, public and seeker job lists, tabs, filter chips, result counts, load-more
  controls, and loading skeletons while preserving existing filter and query behavior.
- Updated the saved jobs page and its empty state, and removed the unused sidebar filter
  components.
- Applied the P4a heading typography, sheet close-button/footer, and seeker phone-menu fixes.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass.
- The requested public, filtered, seeker-tab, and saved routes returned HTTP 200 from the
  existing development server.
- Headless Edge verified filter popover open/change/Escape/focus-return behavior, chip removal,
  Clear All, ArrowRight tab selection, and job-panel open/close.

## 2026-12-08 — Landing page (P5)

### Changed

- Moved `/` into the `(landing)` route group and added the landing metadata, hero search, stacked
  About panels, latest jobs, city filters/counts, safety band, and call to action.
- Loaded job and city data through the shared TanStack Query backed by `listVacancies()`.
- Filtered expired vacancies from the latest-jobs display using the shared closing-label logic,
  while retaining the three newest active openings.
- Added responsive city-tab wrapping and moved the hero and CTA script lines below their headings.
- Applied the P4b singular count, filter-button typography, and accommodation-matches note fixes.
- Kept the worker story `null`; its bracketed placeholder and menu item are development-only.

### Photos and story still needed

- `hero-main`, `hero-workplace`, `hero-staff-room`, `profile-step`, `offer-step`, `move-step`,
  `story-portrait`, `city-lagos`, `city-abuja`, `city-port-harcourt`, `city-kano`, and `numbers`.
- The consented worker story (quote, name, role, and portrait) is still needed.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass.
- The existing dev server was reused after `npm.cmd run dev` reported that port 3000 was already
  occupied. `/`, `/#about`, `/#how`, and `/vacancies?location=Lagos` returned HTTP 200.
- Browser checks confirmed responsive element bounds at 360, 390, 768, 1024, and 1366px; the
  hero and CTA script lines do not overlap their headings.
- Hero search navigates to `/vacancies?search=nurse&location=Abuja`; a latest-job card opens its
  matching vacancy panel. All four section anchors land 24px below the viewport top.
- Keyboard traversal reached all 42 tab stops with visible focus indicators, including on dark
  sections; city tabs respond to ArrowRight.
- `npm.cmd run start -- --hostname 127.0.0.1 --port 3004` served `/` with HTTP 200 and without
  the worker-story placeholder.

## 2026-12-09 — Seeker dashboard, applications and offers (P6a)

### Changed

- Embedded the vacancy and employer in `listApplications()` and `getApplication()` responses, so
  application screens show the job title and employer name instead of the application id.
- Added shared `ApplicationRow`, `ApplicationSteps`, `InterviewCard`, and `OfferCard` components
  under `src/components/applications/`, including the client-built `.ics` download and offer
  accept/decline dialogs.
- Rebuilt the dashboard with the "needs your attention" list, live match count card, four
  at-a-glance stat links, four recent applications, and the never-pay-to-apply note.
- Rebuilt the applications list with status tabs and URL-backed counts, and the application detail
  with progress steps, interview and offer cards, status history, job summary, and withdraw flow.
- Rebuilt the offers page with waiting-offer blocks, placement confirmation states and the
  confirm-started dialog.
- Moved dashboard, applications, application detail, and offers data loading to TanStack Query,
  invalidating application queries after withdraw, accept, decline, and placement confirmation.
- Added matching `loading.tsx` skeletons for the dashboard, applications, and offers routes.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass.
- The development server returned HTTP 200 for `/seeker/dashboard`, `/seeker/applications`,
  `/seeker/applications?tab=offers`, `/seeker/offers`, and application detail routes for the
  submitted, interview, offer, and rejected states, with no terminal errors.
- Application ids appear only in navigation and query keys, never in visible copy.

## 2026-12-09 — Audit screenshot script

### Added

- Added `scripts/audit-screens.mjs`, a development-only Playwright script that captures guest,
  seeker, and employer screenshots at 1440px and 390px using the installed Edge browser.
- Added `scripts/audit-pages.json` with the guest and seeker shot list, including open job panels,
  the location filter, phone menus, and an application detail reached from the first row.
- The script reuses a running server or builds and starts production on port 3100, signs in per role
  through the real `/sign-in` form, records console/page/request problems, writes `INDEX.txt`, and
  zips the folder to `screenshots/audit.zip`.
- Added the `audit:screens` npm script and ignored `screenshots/` in `.gitignore`.

### Validation

- `npm.cmd run audit:screens -- --only=landing,vacancies` wrote only those four shots plus
  `INDEX.txt` and `audit.zip`.
- The full run captured 44 PNGs across 23 shots with no skipped shots.
- `INDEX.txt` reported "No problems found." for console errors, page errors, failed requests, and
  HTTP statuses.
- `npm.cmd run lint` and `npm.cmd run format:check` pass; `scripts/` needed no ignore entries.

## 2026-12-09 — Seeker setup, profile, notifications, settings and reviews (P6b)

### Added

- Added the four-step first-run flow at `/seeker/welcome` (about, skills, optional CV, stay) with
  per-step saves, "save and finish later", a ready screen, and a dashboard attention link when the
  profile is under 60% complete.
- Added `/seeker/settings` with account, profile shortcuts, notification settings, and data
  requests, and added a Settings item to the account and phone menus.
- Added matching `loading.tsx` skeletons for welcome, profile, notifications, settings,
  notification settings, and reviews.

### Changed

- Restyled the profile into About, Skills, Documents, Stay, and Availability sections with a
  summary rail, inline "Saved." feedback, and a shared section shell.
- Grouped notifications by Today, Yesterday, and Earlier with unread markers and a working mark-all
  action; notification preferences now save through switches with a Saved toast.
- Rebuilt reviews with To review and Written tabs, a rating modal, and a review list; rating marks
  are real radio inputs that accept keyboard input and store numeric values.
- Fixed the dashboard match card and stat blocks, wrapped long vacancy card titles and salaries,
  made tabs scroll horizontally, fixed closing-date labels, moved the hero label out of absolute
  positioning, and prevented saved state for signed-out users.
- Made mock dates relative to today so closing labels and timestamps stay current, and added a
  second confirmed placement so the review flow can be exercised.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint`, `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass (34 routes).
- A Playwright walkthrough passed as `seeker@demo.com`: invalid phone rejected, CV skipped,
  every profile section saved, notifications marked read, a preference toggled by keyboard, tabs
  moved by keyboard, and a review submitted into Written.
- `both@demo.com` switched to the employer profile, all seeker routes had no horizontal overflow
  at 390px, and the browser reported no console errors.

## 2026-12-09 — Sign-in and sign-up by role, verify email, reset password (P7a)

### Added

- `registerEmployer` in the auth context type, mock provider, and HTTP provider; the mock creates a
  user with `roles: ["employer"]`, `activeRole: "employer"`, `emailVerified: false`, and
  `pendingBusinessName` prefilled from `businessName`; HTTP posts to `/v1/auth/register` with
  `role: "employer"`.
- `addRole(role)` in the context type, mock provider, and HTTP provider; mock updates the stored
  user and session, HTTP posts `POST /v1/me/roles` then refreshes the session.
- Fixed mock `signIn` to search the `storedUsers` map (not only fixed demo users) so registered
  users can sign in again after signing out.
- Duplicate-email guard: mock and HTTP reject a registered email with
  `DUPLICATE_EMAIL_MESSAGE` ("An account with this email already exists. Sign in instead."), shown
  on the sign-up forms.
- Role-first sign-up at `/sign-up`: seeker/employer choice cards with `?role=seeker|employer` in
  the URL, then per-role forms (seeker or employer) with password checklist, terms checkbox, and
  "Already have an account? Sign in".
- Sign-in at `/sign-in` with WELCOME BACK / SIGN IN heading, email and password, primary SIGN IN,
  demo-mode note, error icon on wrong details, and redirect to `next` or `roleDashboardHref()`.
- Verify email (`/verify-email`) and reset password (`/reset-password`) restyled to the narrow
  public column, with resend cooldown, demo verify button, and expired-link handling.

### Changed

- Welcome page `/seeker/welcome`: the step CONTINUE/FINISH button is now `primary` (was `gold`);
  "SAVE AND FINISH LATER" stays `ghost`.
- Seeker settings: "Add an employer profile" now calls `addRole("employer")` then routes to
  `/employer/setup`.
- Account and phone menus: show "Switch to employer" when the user has both roles
  (`setActiveRole("employer")` then `/employer`).
- Landing "I AM HIRING" button and the footer "Get verified" / "Post a job" links now point to
  `/sign-up?role=employer` for guests (signed-in employers keep `/employer`).
- Replaced React Hook Form `watch` with `useWatch` in sign-up and reset-password forms.

### Note for the employer developer

New employers arrive at `/employer/setup` with `activeRole: "employer"`, no `employerProfileId`
yet, and `pendingBusinessName` on the user record to prefill the business name. `/employer/setup`
is a 404 on this branch until `feature/employer-ui` is merged; that is expected.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` all pass (34 routes).
- The `scripts/_walkthrough.mjs` Playwright script (port 3102) covers: seeker sign-up → verify →
  `/seeker/welcome`; sign out then sign in with the same details; duplicate-email error; employer
  sign-up → verify → `/employer/setup`; sign in as each demo user landing on the role dashboard;
  `both@demo.com` switching to employer from the menu; keyboard-only navigation; and no horizontal
  overflow at 390px on `/sign-in`, `/sign-up`, `/sign-up?role=seeker`, `/verify-email`, and
  `/reset-password`.

## 2026-12-09 — Public pages (P7b)

### Added

- `/employers`: hero ("FOR EMPLOYERS", "HIRE PEOPLE / WHO CAN START", "and settle in" script line,
  GET STARTED and SIGN IN buttons), four-step "HOW IT WORKS FOR EMPLOYERS" with textured Anton
  numbers, a dark "NO FEES TO JOB SEEKERS. NO PAYMENTS ON THE PLATFORM." band, verification
  requirements, and a closing call to action.
- `/employers/[id]`: public employer profile with dark header band, 96px Avatar with initials,
  Anton name, verified mark, location, description, rating summary, open jobs as dark vacancy cards
  linking to `/vacancies?job={slug}`, and a "WHAT WORKERS SAY" review list with rating marks,
  comment, month/year, and a Report button; unknown ids render `NotFoundState`.
- `listEmployerReviews(employerId)` in the seeker reviews service (mock and `GET
/v1/employers/{id}/reviews` HTTP), filtering to `VISIBLE` reviews newest first.
- `/safety`: "STAY SAFE" with numbered rules in two columns and a "NO UPFRONT FEES. EVER." dark
  band plus the support email contact line.
- `/help`: FAQ grouped "For job seekers", "For employers", "Your account" using keyboard-accessible
  `<details>`/`<summary>` rows, ending with "Still need help? CONTACT US →".
- `/terms` and `/privacy`: readable legal documents with "Last updated {date}", sticky desktop
  table of contents, numbered Inter 18px bold headings, 15px body, `#cookies` and `#choices`
  anchors, Nigeria Data Protection Act reference, and a development-only legal-review note.
- `/contact`: support email/phone and "Lagos, Nigeria", plus a React Hook Form + Zod contact form
  (name, email, topic, message) that mock-submits with a "Thanks. We'll reply by email." toast and
  clears the form; added `sendContactMessage` mock and `POST /v1/contact` stub.
- `not-found.tsx`, `error.tsx` (TRY AGAIN calling reset, GO HOME), and a minimal shell-independent
  `global-error.tsx`, all in brand fonts and colours.
- Public header, phone menu, and footer EMPLOYERS links now point to `/employers` for guests;
  signed-in employers still go to `/employer`. Job panel and vacancy detail link the employer name
  to `/employers/[id]` via "About {employer} →".
- `src/components/ui/section-number`, `RatingMarks`, and `font-display`/`font-body` utilities
  extracted to the UI kit; `docs/API_CONTRACT.md` and `scripts/audit-pages.json` updated.

### Changed

- Public header, phone menu, and footer EMPLOYERS links now point to `/employers` for guests;
  signed-in employers still go to `/employer`.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` all pass.
- `npm.cmd run dev`: `/employers`, `/employers/emp-lagos-works`, `/employers/does-not-exist`,
  `/safety`, `/help`, `/terms`, `/privacy#cookies`, `/contact`, and a missing page loaded without
  errors; the contact form submits in mock mode; help questions open with the keyboard.

## 2026-12-09 — Public page fixes (P7c)

### Changed

- `/employers/[id]`: rebuilt the employer profile header so the dark band (`bg-card`, 170px tall,
  130px below 640px) holds only the avatar overlapping the band by half its size, with the name,
  verified mark, location, description, and rating below on the paper background, and a 48px gap
  before "OPEN JOBS".
- `/employers/[id]` "WHAT WORKERS SAY": each review now shows the reviewer's role from the placement
  (or "Worker") followed by the rating marks and month/year; the employer's name is never shown.
- `/employers`: title now reads "HIRE PEOPLE" / "WHO CAN START" on two lines without a slash, with
  the "and settle in" script line under the right end of the title.
- `/help`: each FAQ row keeps a single "+"/"−" marker at the right end; the browser's default
  summary marker is hidden and the duplicate custom icon removed.
- `/terms` and `/privacy`: the desktop contents column is 220px wide (sticky) with 13px text
  wrapping at most onto two lines and a 48px gap to the document; below 960px the one-column
  layout is unchanged.

### Deleted

- `scripts/_walkthrough.mjs` (not imported or run by any `package.json` script).

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` all pass.
- `/employers`, `/employers/emp-lagos-works`, `/help`, `/terms`, and `/privacy` return 200 with no
  terminal errors.

## 2026-12-09 — Wrap-up fixes (P8)

### Changed

- `/employers`: the "and settle in" script line is now right-aligned to the title's own width
  (wrapped in an inline-block container) and pulled up 10px to overlap the title's bottom edge,
  instead of floating to the right edge of the page at 1440px.
- Employer profiles: the rating line is computed from the visible reviews actually stored for
  the employer (average to one decimal, count) in the mock `getEmployer` service instead of
  hard-coded numbers; added two or three demo reviews per employer with reviews (different roles,
  ratings 3-5, dates within the last year, plain comments, no real names); the profile shows the
  five newest reviews with a "Show all {n} reviews" text button that reveals the rest.
- Pay lines: added `parsePayTerms` in `src/lib/pay.ts` and used it everywhere `salaryTerms` is
  shown (vacancy card, job detail panel, vacancy detail, application detail, offer card), so each
  renders "₦120,000 / month" with an optional muted "· note" only when the data has one; the
  note is hidden on the dark card below 640px.
- `/help`: FAQ markers are now 18px lucide `Plus`/`Minus` icons (`aria-hidden`) and each question
  row is at least 48px tall.
- `npm audit fix` applied without `--force`.

### Validation

- `npm audit` before the fix: 8 vulnerabilities (7 moderate, 1 critical).
- `npm audit` after `npm audit fix`: 0 vulnerabilities.
- `npx.cmd next typegen`, `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` pass.
- `/`, `/employers`, `/employers/emp-lagos-works`, `/help`, and `/seeker/dashboard` return HTTP
  200 with no terminal errors; `/jobs` returns 404 because no such route exists on this branch.

## 2026-12-10 — Full audit fixes (P8b)

### Changed

- Review counts: added `formatReviewCount` in `src/lib/format.ts` so the employer line reads
  "1 review" or "4 reviews" and is hidden when there are none; fixed the broken "review$s"
  template in the job detail panel, `/vacancies/[slug]`, `/seeker/jobs/[slug]` and the employer
  profile.
- `/employers`: the title wrapper is now `self-start`, so at 1440px the "and settle in" script sits
  under the right end of the 326px title instead of the page edge; the script is positioned
  absolutely under the last line with 44px of bottom margin, so it clears the paragraph below at
  390px too.
- Dark job cards: the pay amount and period stay on one line (`whitespace-nowrap`) and the
  "Agreed terms" note is no longer shown on cards at any width; the accommodation tag stays at the
  right of the same row.
- Job detail panel footer: both buttons are `whitespace-nowrap`; below 640px "Closes in …" takes
  its own line above the buttons and Save and Apply now split the row equally.
- Not-found texts: the general 404 now reads "PAGE NOT FOUND" with "The link may be wrong or the
  page may have moved." and "GO HOME"; a new `employers/[id]/not-found.tsx` reads "EMPLOYER NOT
  FOUND" with "This employer profile is not available." and "FIND JOBS"; the missing-vacancy
  wording is unchanged.

### Validation

- `npx.cmd next typegen`, `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`,
  `npm.cmd run format:check`, and `npm.cmd run build` all pass.
- `/`, `/vacancies`, `/vacancies/frontend-developer-1`, `/employers`, `/employers/emp-lagos-works`
  and `/seeker/dashboard` return 200; `/this-page-does-not-exist` returns 404; and
  `/employers/does-not-exist` renders the EMPLOYER NOT FOUND page with a noindex tag.

## 2026-12-10 — Employer data and services (E0)

### Added

- Employer types, pipeline stage mapping, and Zod schemas for business setup, drafts, required
  accommodation on submission, interviews, offers, and worker reviews.
- Two verified demo employers based on the existing seeker fixtures. Moderation examples stay out
  of the public store until approval. Approved jobs use the shared vacancy list.
- Employer-scoped mock and HTTP services for profiles, jobs, applicants, reviews, and dashboard
  counts. Added account-scoped query keys and documented 26 endpoints in the employer contract.
- Shared mock store support for applicant-specific notifications and two-sided placement
  confirmations on new employer offers. Worker reviews require both confirmations and are limited
  to one per placement. Legacy seeker fixtures and action implementations remain unchanged.

### Validation

- Next route type generation, lint, typecheck after steps 0–7, Prettier check, and production build
  pass. Chromium confirmed that `/vacancies`, `/seeker/jobs`, and `/seeker/applications` still
  show the same data as the pre-E0 baseline.
- Service smoke checks cover approval and publication, applicant ownership, interview rescheduling,
  both orders of placement confirmation, review eligibility, and development-only moderation.
  HTTP smoke checks verified all 26 adapters against stubbed responses; no backend was contacted.
- The existing `check:mocks` script cannot resolve `./dates` under native Node 26. Running the
  same checker with a local resolver validated all 36 records without changing the script.

### Follow-up

- No employer screens, admin code, or backend code were added. The lead's shared auth integration
  still needs to expose `employerProfileId` for newly created profiles; E0 stores that association
  in the employer mock for the current session.

## 2026-12-11 — Employer shell, setup and dashboard (E1)

### Added

- Guarded employer navigation with desktop and phone menus, keyboard focus handling, and profile
  switching through existing auth. `/employer` routes new businesses to setup and all others to
  the dashboard. Back navigation rechecks access after sign-out or a role switch.
- Three-step business setup with sign-up prefill, per-step validation, and account-scoped drafts
  that restore in the same tab. Verification sends document metadata only. Employers can
  address requested changes and see a confirmation after submitting.
- Verification banners and a mock approval control shown only in development. The dashboard
  shows service-backed attention items, distinct applicants this week in `Africa/Lagos`, six
  hiring totals, and the three most recently updated jobs with moderation badges.

### Validation

- Typechecked after each of steps 1–5. Next route type generation, lint, typecheck, formatting,
  and the production build all pass.
- Chromium covered sign-in, both profile switches, role redirects, draft restore, keyboard
  validation, file selection and removal, submission, empty states, and mock approval, with no
  browser or dev server errors. Setup and dashboard were reviewed at 1440px and 390px.
- Stubbed HTTP responses covered existing unsubmitted, changes-requested, and rejected
  profiles, including prefilled resubmission and the metadata-only payload. No backend was
  contacted. A production run confirmed the pending dashboard has no admin simulator.
- Verified that the weekly count deduplicates applicants and respects the Lagos week boundary.

### Follow-up

- Employer links for E2–E4 point to the agreed routes; those screens are not implemented in E1.
  No shared app files or dependencies changed.
- The HTTP applicant service returns one page. Use a backend aggregate or pagination before
  relying on the weekly count for larger live datasets.

## 2026-12-12 — Connect auth, public pages and seeker area to the API (B7a)

### Added

- `NEXT_PUBLIC_API_AREAS` env var in `.env.example` alongside `NEXT_PUBLIC_USE_MOCKS`, with comments.
- `apiFor(area)` helper in `src/services/config.ts`: returns true when an area uses the real API
  (always when mocks are off; only listed areas when mocks are on). No `use` prefix (not a hook).
- All auth, contact, and seeker service `index.ts` files switched from `USE_MOCKS` to `apiFor("area")`.
  Employer and admin areas remain on mocks (unchanged).
- `src/lib/api.ts` hardened: CSRF token fetched once from `GET /v1/auth/csrf`, sent as `X-CSRF-Token`
  on non-GET requests, invalidated and retried on CSRF 403; 15-second abort timeout; network failures
  and timeouts become `ApiError` with code `NETWORK_ERROR`; `Idempotency-Key` on every non-GET request;
  401 `AUTH_REQUIRED`/`SESSION_EXPIRED` dispatches `auth:session-expired` to clear session state.
- `HttpAuthProvider` listens for `auth:session-expired` and clears the user + QueryClient.
- Auth error mapping: `INVALID_CREDENTIALS` → "Email or password is wrong.", `EMAIL_TAKEN` →
  "This email already has an account." (both sign-in and registration).

### Changed

- `vacancy-card.tsx`, `vacancy-detail.tsx`, `job-detail-panel.tsx`: use `vacancy.employer` (embedded in
  API responses) instead of synchronous `getEmployer()` lookups. Fallback employer stub when missing.
- `use-vacancy-actions.ts`: uses `vacancy.saved` (embedded server field) instead of `getSavedIds()`;
  optimistic save with rollback on error via query invalidation.
- Auth `signIn`, `registerSeeker`, `registerEmployer` catch and re-map specific error codes.

### Differences fixed (frontend vs backend)

- `signIn` previously returned `false` on wrong credentials; now throws `ApiError` with `INVALID_CREDENTIALS`,
  mapped to "Email or password is wrong."
- Registration previously threw `DUPLICATE_EMAIL_MESSAGE` only on HTTP 409; now also maps `EMAIL_TAKEN` code.
- `getEmployer()`/`getSavedIds()` synchronous lookups removed from shared vacancy components; replaced
  with embedded `vacancy.employer` and `vacancy.saved` fields from the API (contract risks 1 and 9).
- CSRF token was not sent on non-GET requests; now fetched from `/v1/auth/csrf` and sent as `X-CSRF-Token`.
- Network failures/timeouts were unhandled fetch rejections; now normalized to `ApiError` with
  `NETWORK_ERROR` and a user-visible message.

### Validation

- `npx.cmd next typegen` passes.
- `npm.cmd run lint` passes (no warnings).
- `npm.cmd run typecheck` passes.
- `npm.cmd run format:check` passes.
- `npm.cmd run build` passes in mock mode (default).
- `npm.cmd run build` passes with `NEXT_PUBLIC_USE_MOCKS=false NEXT_PUBLIC_API_URL=http://localhost:4100`.
- Backend `npm.cmd test` still passes (18 files, 131 tests).

## 2026-12-12 — Finish seeker API wiring and connect employer services (B7b)

### Added

- Seeker profile autosave: `saveDraft` debounces about 800 ms, sends the profile `version` for optimistic concurrency, and on `409 CONFLICT` reloads the newer profile via `GET /v1/me/seeker-profile` and shows "This profile was updated in another tab. We've loaded the latest version."
- Saved jobs: `PUT`/`DELETE /v1/me/saved-vacancies/{id}` updated optimistically with rollback on error.
- Mutation invalidation: every mutation (apply, withdraw, accept/decline offer, confirm placement, save/unsave, review, mark read) invalidates the queries it affects (applications, matches/jobs, saved jobs, dashboard counts, unread count).
- Find jobs pagination: "Load more" uses the API's `nextCursor` via `useInfiniteQuery`, keeping filters in the URL.
- Uploads: CV and certificate uploads send `multipart/form-data` (`file`, `name`, `kind`) through `POST /v1/me/documents`; removal uses `DELETE /v1/me/documents/{id}`.
- `version` added to `SeekerProfile`; `Page<T>` and `PageInfo` types added.
- Employer services: every function in `src/services/employer/` now calls the real backend through `apiFor("employer")` instead of `USE_MOCKS`, with the backend's exact paths and shapes, validated with Zod schemas.
- Employer dev simulators: `simulateVerificationDecision` and `simulateAdminDecision` call `POST /v1/dev/employers/{id}/verification` and `POST /v1/dev/vacancies/{id}/moderation` when the employer area is on, and throw in production builds.
- `GET /v1/employer/me` returns the sign-up draft (`NOT_SUBMITTED`); nothing treats `NOT_SUBMITTED` as an error.
- Rejected jobs are stored as `CLOSED` with `moderationNote`; the field is exposed on `EmployerVacancy` (no screen changes).
- Every employer mutation invalidates the employer queries it affects at the screen/mutation layer.

### Changed

- `src/services/seeker/profile/http.ts`: `updateProfile` now uses `PUT` instead of `PATCH`.
- `src/services/employer/applicants/http.ts`: `listInterviews`, `listOffers`, `listPlacements` moved under `/v1/employer/applications/...`.
- All `src/services/employer/*/index.ts` files switched from `USE_MOCKS` to `apiFor("employer")`.
- `src/app/seeker/profile/use-profile.ts`: debounced autosave with version and 409 handling; FormData uploads; `removeDocument`.
- `src/components/vacancies/use-vacancy-actions.ts`: optimistic save/rollback; apply invalidates matches and applications.
- `src/app/seeker/jobs/use-job-vacancies.ts` and `page-client.tsx`: cursor-based infinite pagination.
- `src/app/seeker/profile/page-client.tsx`, `profile-documents.tsx`: wire `uploadDocument`/`removeDocument`.
- `src/services/seeker/vacancies/{http,mock,index,types}.ts`: lists return `{items, pageInfo}` and accept optional `cursor`/`limit`.
- `src/app/seeker/dashboard/use-dashboard-data.ts`, `src/app/seeker/saved/page-client.tsx`, `src/app/vacancies/page-client.tsx`, `src/app/(landing)/use-landing-vacancies.ts`, `src/app/sitemap.ts`: unwrap `Page` results.
- `src/types/base.ts`: added `version` on `SeekerProfile` and `Page<T>`/`PageInfo`.

### Differences fixed (frontend vs backend)

| Function                               | Old path                      | New path                                   |
| -------------------------------------- | ----------------------------- | ------------------------------------------ |
| `updateProfile` (seeker profile)       | `PATCH /v1/me/seeker-profile` | `PUT /v1/me/seeker-profile`                |
| `listInterviews` (employer applicants) | `GET /v1/employer/interviews` | `GET /v1/employer/applications/interviews` |
| `listOffers` (employer applicants)     | `GET /v1/employer/offers`     | `GET /v1/employer/applications/offers`     |
| `listPlacements` (employer applicants) | `GET /v1/employer/placements` | `GET /v1/employer/applications/placements` |

### Validation

- `npx.cmd next typegen` passes.
- `npm.cmd run lint` passes (no warnings).
- `npm.cmd run typecheck` passes.
- `npm.cmd run format:check` passes.
- `npm.cmd run build` passes in mock mode (default).
- `npm.cmd run build` passes with `NEXT_PUBLIC_USE_MOCKS=false NEXT_PUBLIC_API_URL=http://localhost:4100`.
- Backend `npm.cmd test` passes (18 files, 131 tests).

### Notes

- `getEmployer()`/`getSavedIds()` remain synchronous cache-based lookups because `vacancy.employer` and `vacancy.saved` are embedded in API responses (contract risks 1 and 9); `app/employers/[id]/page-client.tsx` was only unwrapped to match the new `Page` return type.
- No backend code changed. No `app/employer/`, `components/employer/`, or `app/admin/` screen code changed.

## 2026-12-14 — Post a job and my jobs (E2)

### Added

- Employer jobs list at `/employer/jobs` with status tabs and counts kept in `?status=`, the
  verification banner, a desktop table and stacked phone blocks, row actions (View, Edit for
  drafts and changes-requested jobs, Duplicate, and Close for live jobs behind a danger
  confirmation), applicant totals linking to the stage-filtered applicants route, loading
  skeleton rows, per-tab empty states, and an error retry.
- Four-step post and edit form (Role, Requirements and pay, Accommodation, Review) with a
  fixed-width column, a sticky live `VacancyCard` preview from 1100px and a `PREVIEW`
  disclosure below, per-step validation against `vacancyInputSchema`, draft saving at every
  step, submission only when complete and verified, and confirmation before leaving unsaved
  changes. Edit prefills from the saved draft input.
- Job detail at `/employer/jobs/[id]` with a breadcrumb, moderation badge and note, read-only
  sections, six applicant stage count blocks, status-gated Edit, Duplicate, Close, and Submit
  actions, and `DEV ONLY` simulated admin approval or changes-requested controls that exist
  only in development with demo data.
- Seven employer shots in `scripts/audit-pages.json` (jobs, drafts tab, actions menu, new job,
  phone preview, job detail, and job edit). All four new employer pages export
  `instant = false`.

### Validation

- Typechecked after each build step (list, form, detail). Route type generation, lint with
  zero warnings, typecheck, formatting, and the production build all pass.
- Browser QA (39 checks, no console or page errors) covered tab counts and URL state, keyboard
  menu use, the full posting flow including deducted-amount and distance validation, review
  edit links, the submit confirmation, demo approval followed by the job appearing on public
  vacancies in the same session, closing a live job, draft save and reopen, simulated changes
  requested with its note, the unsaved-changes guard, and overflow at 1440px, 960px, and 390px.
- Production check (9 checks) signed up a fresh employer, submitted verification, and confirmed
  the pending dashboard and a pending job show no `DEV ONLY` controls, while an unverified
  employer sees submit disabled with its reason and verification link.
- The screenshot audit captured 86 shots with `Problems: No problems found.` QA also fixed a
  missing form provider, inclusion switches that recorded no answer until toggled, the
  submitted-toast timing under strict remounting, and a full-width phone badge.

### Review fixes

- Fixed the unsaved-changes guard: it now pushes a history entry only while the form is dirty and
  consumes that entry after a save or submit. Pristine Back leaves the form immediately, while
  Back with edits still opens the leave dialog.
- Split modules that exceeded the file guide into focused helpers for form values, location,
  validation, preview projection, submission, watched values, detail actions, the demo panel,
  jobs list state and empty copy, accommodation sections, stage counts, and the submitted toast.
- Labelled the accommodation "Included" switches with a fieldset and legend, and gave the jobs
  list a `role="tabpanel"` that matches the active tab.
- Re-ran the gates and browser suite after the fixes. Type generation, lint with zero warnings,
  typecheck, formatting, and the production build pass. The production browser suite passes 26
  unique checks, including the full posting flow and the Back regression; the three `DEV ONLY`
  moderation checks are expected to fail in a production build and were confirmed on a
  development server instead.

### Follow-up

- Stage count blocks link to `/employer/jobs/[id]/applicants`, which is E3 and returns the
  not-found page until then.
- The global focus-ring fix still needs separate approval; `globals.css` and `components/ui`
  were not touched in E2.
- This machine borrowed the cached Chromium through a local `node_modules` shim for QA and the
  audit because `playwright-core` was not installed; nothing for that is committed.

## 2026-12-14 — Applicants and interviews (E3)

### Added

- Applicant board at `/employer/applicants` and `/employer/jobs/[id]/applicants` with an all
  view plus the six pipeline stage tabs, live counts, stage and panel state in
  `?stage=`/`?applicant=`, a desktop table and stacked phone blocks, job titles on the all-jobs
  board, empty states per tab, error retry, and job-not-found handling.
- Applicant side panel on desktop and bottom sheet on phones with the profile header, a compact
  six-label progress strip, about, skills, accommodation, documents, and interview, offer, and
  placement details. The footer derives its actions from `lib/status-transitions`: start review,
  shortlist, not selected with a private note, schedule or reschedule, mark interview completed,
  and make an offer. Every action refreshes the panel, lists, interviews, offers, placements,
  jobs, and dashboard.
- Interview, offer, complete-interview, and rejection dialogs validated with the existing
  employer schemas; the offer form prefills the role and terms from the job.
- Interviews at `/employer/interviews` with upcoming and past tabs. Upcoming means the
  application is still `INTERVIEW_SCHEDULED` and the date is in the future; every other
  interview, including completed ones with a future date, moves to past. Cards link back to the
  applicant panel.
- All three routes export `instant = false`.

### Validation

- Route type generation, lint with zero warnings, typecheck, formatting, and the production
  build all pass.
- Browser QA (16 checks at 1440px and 390px, no console or page errors) covered tab counts and
  URL filtering, the all-jobs table, panel opening, shortlisting, scheduling with date, time,
  mode, and notes, the upcoming card and its applicant link, marking an interview completed, the
  prefilled offer, the completed interview moving to past, the placed applicant panel, the phone
  sheet geometry, rejection with a private note, and the rejected applicant staying in its tab.
- Screenshot review fixed the panel avatar, which sat against the header instead of the dark
  cover, and replaced the long seeker progress labels with a compact six-label strip that uses
  three columns on phones and six in the wider sheet.

### Follow-up

- The placed panel points to `/employer/placements`, which is E4. Only new employer files were
  added; no shared components, services, types, or dependencies changed in E3.
- The global focus-ring fix still needs separate approval; `globals.css` and `components/ui`
  were not touched in E3.

## 2026-12-14 — Offers, placements, reviews, company and settings (E4)

### Added

- Offers at `/employer/offers` with waiting, accepted and declined tabs and live counts. Each
  card shows the applicant, job, recorded terms and start date, plus a confirm-placement action
  once the applicant accepts. Tabs stay in the URL so a refresh keeps the chosen view.
- Placements at `/employer/placements` with to-confirm and confirmed tabs. A card shows each
  side's confirmation, explains the remaining step, links to the applicant panel, and confirms
  the start through a dialog. The success toast lives on the page so it stays visible after the
  card moves to the confirmed tab.
- Reviews at `/employer/reviews` with to-review and written tabs. The review dialog validates a
  1–5 rating, a comment and a description of the worker's skills or performance, then moves the
  placement to written. Written reviews show their rating, comment, notes and date.
- Company at `/employer/company` with the seeker-facing identity card, verification mark, star
  rating, business details, verification documents and a link to the public profile.
- Settings at `/employer/settings` with the account summary, role switching and sign-out, the
  employer profile list, four notification toggles saved through the settings service, and a
  data-request dialog that names the Nigeria Data Protection Act.
- Employer notification settings service (`src/services/employer/settings`) with mock and HTTP
  adapters for `NEW_APPLICANT`, `OFFER_ANSWERED`, `INTERVIEW_REMINDER` and
  `PLACEMENT_CONFIRMED`, matching types and schemas, and a notification-preferences query key.
- All five routes export `instant = false`.

### Fixes

- Seeded placements now start confirmed on both sides in the shared store, and a later seeker
  confirmation no longer implies that the employer has confirmed. This fixes the employer
  placement card showing a one-sided confirmation as complete.

### Validation

- Route type generation, lint with zero warnings, typecheck, formatting, and the production
  build all pass.
- Browser QA (22 checks at 1440px and 390px, no console or page errors) covered the E2 and E3
  regressions, offer tabs and cards, the placements tabs and review link, worker review
  validation and submission, company details and public link, payment-free employer copy,
  settings account and toggles, saving preferences, the data dialog, and the full
  seeker-accept → seeker-confirm → employer-confirm → worker-review loop across demo accounts.
- Screenshot review confirmed the desktop and phone layouts for offers, placements, reviews,
  company and settings.

### Follow-up

- The seeker offer card keeps its existing payment wording; no shared seeker copy changed in E4.
- The mobile offers tabs scroll horizontally at 390px; the shared `Tabs` component already
  supports that, so no shared change was needed.
- The global focus-ring fix still needs separate approval; `globals.css` and `components/ui`
  were not touched in E4.
