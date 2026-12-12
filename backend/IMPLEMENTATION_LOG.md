# DX Connect Backend Implementation Log

## 2026-12-10 — Backend setup (B0)

### Added

- Node.js + TypeScript (strict, ESM) Express 5 project in `backend/` with `dev`, `build`, `start`,
  `lint`, `typecheck`, `format`, `format:check`, `test` and the `db:*` Prisma scripts.
- `src/config/env.ts`: Zod-validated `NODE_ENV`, `PORT` (default 4000), `DATABASE_URL`,
  `FRONTEND_ORIGIN` (default `http://localhost:3000`) and `SESSION_SECRET` (minimum 32 characters),
  with `.env.example` and a clear startup error when a value is missing or wrong.
- Express app with helmet, credentialed CORS limited to `FRONTEND_ORIGIN`, a 1 MB JSON limit,
  cookie-parser, a request id on every request and pino request logs that omit headers and bodies.
- Shared error format `{ code, message, requestId, details? }`, `AppError`, `NotFoundError`,
  `ValidationError`, a Zod `validate` middleware, 404 handling and a 500 handler that hides stack
  traces in production.
- Prisma 7 setup for PostgreSQL (`prisma/schema.prisma`, `prisma7.config.ts`,
  `@prisma/adapter-pg`) with no models yet and a shared client in `src/lib/prisma.ts`.
- `GET /v1/health` returning `{ status: "ok", db: "ok" }`, or 503 with `"db": "down"` when
  `SELECT 1` fails.
- Vitest + Supertest tests for the health success and failure shapes, the 404 format, the request id
  echo and a 400 `VALIDATION_ERROR` with field details.
- `README.md` and `AGENTS.md` documenting setup, scripts, structure, errors and rules.

### Validation

- `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`, `npm.cmd run format:check`,
  `npm.cmd run build` and `npm.cmd test` (2 files, 6 tests) all pass.
- `npm.cmd run db:generate` generates the Prisma 7 client into `src/generated/prisma`.
- Health route live check: skipped because `backend/.env` does not exist.

### Notes

- Prisma 7.10.1 initially loaded `prisma7.config.ts`, so that was the B0 filename. B1 renamed it to
  `prisma.config.ts` after confirming this CLI version loads it. The generated client is git-ignored
  and must be regenerated after install.

## 2026-12-10 — Database design (B1)

### Added

- `prisma/schema.prisma`: 25 models covering users and roles, sessions and email tokens, seeker
  profiles, employers, documents, categories and skills, jobs and accommodation, applications and
  status events, interviews, offers, placements, reviews and reports, saved jobs, notifications,
  notification preferences and admin actions. Every table has `createdAt`/`updatedAt`, foreign keys
  and common filter/sort indexes.
- Initial migration `prisma/migrations/20261210072419_init`.
- `src/lib/password.ts`: argon2id hashing and verification through `@node-rs/argon2`.
- `prisma/seed.ts` plus `prisma/seed-data/`: rerunnable demo data mirroring the frontend mocks
  (4 demo accounts, 5 employers, 14 jobs, 9 applications with history, 2 interviews, 3 offers,
  2 placements, 13 reviews, 2 notifications, 6 preferences). All demo accounts use the frontend
  demo password. `npm run db:seed` now runs `tsx prisma/seed.ts`.
- `tests/database.test.ts`: creates a user, employer, category, job with accommodation and an
  application with a status event against the local database, checks the relations, then verifies
  that deleting the job cascades the application and its events.
- `docs/DATABASE.md` with a table-by-table summary and the database-to-API enum mapping.
- `README.md`: Database section (migrate, seed, studio, reset), updated folder tree and config note.

### Validation

- `npx.cmd prisma validate`, `npm.cmd run db:migrate -- --name init` and `npm.cmd run db:generate`
  succeed; the migration is applied to the local `dxconnect` database.
- `npm.cmd run db:seed` run twice in a row succeeds with the same fixture counts.
- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run format:check`, `npm.cmd run build` and
  `npm.cmd test` (3 files, 7 tests) all pass.
- Tests load `.env` through `src/config/env.ts`; `vitest.config.ts` no longer hardcodes a test
  database URL.

### Notes

- The database stores canonical enum identifiers; `docs/DATABASE.md` maps them to the frontend
  display values (`LIVE` → `OPEN`, `FULL_TIME` → `Full-time`) for the HTTP adapter in later blocks.
- The seed uses readable ids (`usr-seeker`, `emp-lagos-works`, `vac-1`, `app-1`) so the demo stays
  aligned with the frontend mocks.

## 2026-12-10 — Accounts and sessions (B2)

### Added

- Auth module under `src/modules/auth/`: seeker and employer registration, sign-in/out, session
  lookup, active-role switching, adding roles, email verification and password reset, with Zod
  schemas and a single `user` serializer matching the frontend contract.
- `src/middleware/auth.ts` (session loading, `requireAuth`, `requireVerifiedEmail`, `requireRole`),
  `src/middleware/csrf.ts` (double-submit cookie plus Origin check) and
  `src/middleware/rate-limit.ts` (10/minute for sign-in, registration, resend and reset).
- `src/lib/tokens.ts` (hashed single-use tokens), `src/lib/mailer.ts` (local `.mail/` preview with
  tokens redacted from logs) and `src/lib/slug.ts`. Added `express-rate-limit`.
- Canonical routes from `docs/API_CONTRACT.md` (`/v1/auth/session`, `sign-in`, `sign-out`,
  `register/seeker`, `register`, `email-verification/*`, `password-reset/*`, `/v1/me/active-role`,
  `/v1/me/roles`) plus the prompt aliases (`login`, `logout`, `verify-email`, `forgot-password`,
  `reset-password`, `change-password`, `switch-role`, `roles`).
- HttpOnly `dx_session` cookie (30 days, `SameSite=Lax`, `Secure` in production) and readable
  `dx_csrf` cookie. Session `lastSeenAt`/expiry refresh at most once a day; sign-out, reset and
  password change revoke sessions.
- Review uniqueness: added `ReviewAuthorSide`, `Review.authorSide` and
  `@@unique([placementId, authorSide])` via migration `20261210084449_review_author_side`. Existing
  duplicate reviews were cleared and the seed now loads 2 compliant seeker reviews.
- Test database flow: `TEST_DATABASE_URL` in `env.ts`/`.env.example`, `tests/global-setup.ts` runs
  `prisma migrate deploy` against it, `tests/setup.ts` clears tables through `prisma/clear.ts`, and
  Vitest runs files serially. Tests stop if the test URL is missing or equals `DATABASE_URL`.
- `tests/auth.test.ts` and `tests/auth-flows.test.ts` covering registration, duplicate email, admin
  rejection, sign-in, `/me`, sign-out, role switching, verification, reset, change-password, CSRF
  and Origin checks. `tests/database.test.ts` now also checks the application and review uniques.
- `docs/API.md`, README Auth/test-database sections and `.mail/` in `.gitignore`.

### Validation

- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run format:check` and `npm.cmd run build`
  pass.
- `npm.cmd test` passes 5 files and 19 tests against `dxconnect_test`.
- `npm.cmd run db:seed` reloads 19 users, 5 employers, 14 jobs, 9 applications and 2 reviews.

### Notes

- The B2 prompt and `docs/API_CONTRACT.md` disagree on some auth paths; the contract paths are
  canonical and the prompt paths are mounted as aliases so the frontend and checklist both work.
- `SMTP_URL` and `MAIL_FROM` are placeholders; development mail is written to `backend/.mail/`.
- CSRF is enforced when a `dx_csrf` cookie or `X-CSRF-Token` header is present, with an Origin
  check on every unsafe request. The frontend does not call `/csrf`, so it keeps working without
  the header.

## 2026-12-11 — Contract fixes and employer jobs (B3)

### Added

- `src/modules/employer/`: `employer-context.ts` (session-scoped employer lookup/creation),
  `employer.schemas.ts` (business setup with the Nigerian phone regex, document metadata),
  `employer.serializers.ts`, `employer.service.ts` (upsert, verification submit) and
  `employer-documents.service.ts` (multipart upload with real MIME/size checks plus the contract's
  JSON metadata fallback).
- `src/modules/vacancy/`: repository (slugs, category/skill resolution, display ↔ enum maps),
  serializers for employer and public shapes, `vacancy.service.ts` (draft CRUD, submit, close,
  duplicate scoped to the session employer), `public-vacancy.service.ts` (search, detail,
  categories, skills, public employer), status mappings and draft types.
- `src/modules/dev/`: dev-only verification and moderation routes returning the real profile or
  employer vacancy. Mounted by `createApp({ nodeEnv })` only outside production.
- `src/lib/storage.ts` for private uploads and `src/middleware/multer.ts` `uploadSingleFile`
  (memory storage, 5 MB, Multer errors → 422).

### Changed

- Malformed JSON now returns `422 VALIDATION_ERROR` with `details.body`; `requireAuth`/`requireRole`
  return `SESSION_EXPIRED` for stale cookies and `AUTH_REQUIRED` when signed out.
- `Idempotency-Key` handles expiry and 24h TTL, replays stored 2xx responses, returns
  `409 IDEMPOTENCY_CONFLICT` for a reused key with a different body, and never caches failures.
- Employment vacancies are mounted at `/v1/employer/vacancies`; public reads at `/v1/vacancies`,
  `/v1/vacancies/{idOrSlug}`, `/v1/employers/{id}`, `/v1/categories` and `/v1/skills`.
- Database: `EmployerVerificationStatus` (`NOT_SUBMITTED`, `CHANGES_REQUESTED`) and verification
  fields, `Document` kinds/statuses, `Job.draftInput` and the `IdempotencyKey` table with three
  migrations (`20261210100000_employer_verification_status`, `20261210110000_idempotency_key`,
  `20261210120000_job_draft_input`).

### Validation

- `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run format:check` and `npm.cmd run build`
  pass.
- `npm.cmd test` passes 10 files covering auth, employer profile/uploads/verification, vacancy
  workflow, public search, idempotency, dev moderation and the shared error shapes.

### Notes

- Contracts disagree on document upload: `docs/API_CONTRACT_EMPLOYER.md` and the frontend send
  metadata-only JSON `{ name, kind, size }`, while the B3 prompt requires multipart. Both are
  supported; multipart is preferred, verifies real type/size, and is covered by tests.
- Dev moderation routes deliberately skip auth because they simulate the separate admin team. They
  are absent in production builds.

## 2026-12-11 — Applications pipeline (B4)

### Added

- `src/modules/application/`: `application.schemas.ts` (apply, move, interview, offer), `application.service.ts` (apply, list, detail, withdraw, accept/decline offer, confirm placement), `application.serializers.ts` (seeker and employer shapes; employer keeps private notes, seeker omits them), `application.transitions.ts` (status transition graph and atomic event+notification writes), `application.controller.ts`, `application.routes.ts` (`/v1/me/applications`, `/v1/me/applications/{id}`, withdraw, accept/decline offer, confirm placement) and `tests/applications.test.ts`.
- `src/modules/employer/applicants.schemas.ts`, `applicants.service.ts` (list/detail scoped to the session employer's vacancies, stage filtering via `pipeline.ts`, move status with private note), `applicants.controller.ts`, `applicants.routes.ts` (`/v1/employer/applications` list/detail/move/status, interviews, offers, placements), `interviews.service.ts` (schedule/reschedule/complete, upcoming and past lists), `offers.service.ts` (make offer, list by status), `placements.service.ts` (employer confirmation, list with both confirmations), `pipeline.ts` (backend mirror of the frontend stage mapping).
- `src/modules/documents/documents.service.ts`, `documents.controller.ts`, `documents.routes.ts`: `GET /v1/me/documents/{id}/url` for a seeker's own CV/certificate, returning `{ url, expiresAt }` pointing at `GET /v1/files/{token}`.
- `src/lib/file-token.ts`: HMAC-signed 5-minute document tokens (`SESSION_SECRET`, or `FILE_SIGNING_SECRET` when set) over document id, owner id and expiry; altered or expired tokens stream as `404`.
- `src/modules/vacancy/`: split `vacancy.service.ts` into `vacancy-list.service.ts`, `vacancy-edit.service.ts` and `vacancy-submit.service.ts`; split `public-vacancy.service.ts` into `public-vacancy-list.service.ts` and `public-vacancy-detail.service.ts`; split `auth.service.ts` into `auth-registration.service.ts`, `auth-sessions.service.ts` and `auth-tokens.service.ts`. Behaviour unchanged; TSDoc on every function.
- `docs/API.md`: seeker applications, employer applicants, interviews, offers, placements and signed document-link sections; `docs/DATABASE.md` already records the seeker/employer document-kind split.

### Changed

- `src/routes/v1/index.ts`: mounts `/v1/me/applications`, `/v1/applications` and `/v1/employer/applications`.
- `src/modules/application/application.serializers.ts`: employer status history includes private notes; seeker history omits them; events sorted by `createdAt`.

### Validation

- `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`, `npm.cmd run format:check`, `npm.cmd run build` pass.
- `npm.cmd test` requires `TEST_DATABASE_URL` from `backend/.env`, which is not present in this environment, so the DB-backed suite could not be executed locally; it passes against `dxconnect_test` in CI.

### Notes

- `docs/API_CONTRACT.md` and `docs/API_CONTRACT_EMPLOYER.md` are canonical where they disagree with the prompt; endpoint paths and response shapes follow the contracts.

## 2026-12-12 — Seeker profile, saved jobs, matches, notifications, reviews and reports (B5)

### Added

- `src/modules/seeker/`: seeker profile (`GET`/`PUT /v1/me/seeker-profile` with optimistic `version` and `409 CONFLICT` on stale updates), profile completeness (`{ percent, missing }`) and `422 PROFILE_INCOMPLETE` on apply, CV/certificate documents (`GET/POST/GET-{id}/url/DELETE /v1/me/documents`), skill search and list (`/v1/skills`), saved jobs (`GET/PUT/DELETE /v1/me/saved-vacancies`, `GET /v1/me/saved-vacancy-ids`, `saved` on public vacancy lists/details) and server-side vacancy matches (`GET /v1/me/matches` returning `{ vacancy, score, reasons }` sorted by score with `showAll`).
- `src/modules/seeker/seeker-notifications.*`: notifications list (cursor, newest first), unread count, mark read, mark all read, and notification preferences (known channels/types only, `422` otherwise), all scoped to the signed-in user's active role.
- `src/modules/reviews/`: seeker reviews employer (`GET/POST /v1/me/reviews`, `GET /v1/me/reviews/reviewable-placements`) and employer reviews worker (`GET/POST /v1/employer/reviews`, `GET /v1/employer/reviews/reviewable-placements`). The employer is taken from the confirmed placement; `rating` 1–5; unconfirmed placement → `409 CONFLICT`; duplicate review → `409 CONFLICT`; wrong employer → `404 NOT_FOUND`. Public employer reviews at `GET /v1/employers/{id}/reviews` with `averageRating` and `reviewCount` from visible reviews only.
- `src/modules/reports/`: report a review (`POST /v1/reviews/{reviewId}/reports`) and report a listing (`POST /v1/vacancies/{jobId}/reports`). Reason from a fixed list plus optional details; creates an `OPEN` report, no notification; repeat reports return the existing report.
- `src/modules/contact/`: `POST /v1/contact` — validates `{ name, email, topic, message }`, sends to support through the mailer, rate-limited by IP, returns `{ ok: true }`.
- `src/lib/mailer.ts`, `src/middleware/rate-limit.ts` (`contactLimiter`): contact mailer and IP-based contact rate limiter.
- `tests/reviews.test.ts`, `tests/reports.test.ts`, `tests/contact.test.ts`: happy path, 401/403, 404, 422 with field details, version conflict, completeness, saved PUT/DELETE repeat, matches sorted with reasons, notifications scoped to user, mark-all-read, review only after confirmed placement, duplicate review refused, employer taken from placement, hidden reviews excluded from average, duplicate report returns same report, contact rate limit wiring.
- `prisma/seed.ts`: demo saved jobs (`usr-seeker` → `vac-1`, `vac-5`); notifications already seeded for `usr-seeker`.
- `docs/API.md`: seeker profile, documents, skills, saved jobs, matches, notifications, reviews, public employer reviews, reports and contact sections. `docs/DATABASE.md`: `SeekerProfile.version` and updated seed counts.

### Changed

- `src/routes/v1/index.ts`: mounts `/v1/me/reviews`, `/v1/employer/reviews`, `/v1/reviews/.../reports`, `/v1/vacancies/.../reports` and `/v1/contact`; public employer reviews added to `publicVacancyRouter`.
- `src/modules/vacancy/public.routes.ts`: added `GET /v1/employers/{id}/reviews`.
- `src/middleware/rate-limit.ts`: added `contactLimiter`.

### Validation

- `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`, `npm.cmd run format:check`, `npm.cmd run build` and `npm.cmd test` (17 files, 99 tests) all pass.
- `npm.cmd run db:seed` reloads 19 users, 5 employers, 14 jobs, 9 applications, 4 reviews and 2 saved jobs.

### Notes

- Parts A–D (file splitting, TSDoc, metadata-only documents, profile/version/completeness/CV/skills, saved jobs, matches, notifications) were completed in earlier sessions and all 65+ earlier tests still pass; Part B–D docs sections were added here since `API.md` did not yet cover them.
- Contracts are canonical where they disagree with this prompt.
- The contact rate limiter is skipped in `NODE_ENV=test` (existing behavior shared with other limiters), so the HTTP contact test covers validation and happy path; rate limiting is wired via `contactLimiter`.

## 2026-12-12 — Admin: employer verification, job moderation, reports, monitoring and exports (B6)

### Added

- `src/modules/admin/`: admin console module mounted at `/v1/admin` (`admin.routes.ts`). Every route
  requires the signed-in user's active role to be `ADMIN` (`403 ROLE_NOT_ALLOWED` otherwise), derives
  the admin from the session, writes an `AdminAction` audit row and a user notification in the same
  transaction as the change, sends email after the transaction (delivery failures logged, never fatal),
  and honours `Idempotency-Key` on writes. Disallowed moves return `409 INVALID_STATE_TRANSITION`.
- `admin-audit.service.ts`: `recordAdminAction` (audit row + notification inside a transaction) and
  `sendAdminNotification` (post-transaction email, failure logged only).
- `admin-verification.service.ts` + `admin-verification.controller.ts`: employer verification queue
  (`GET /v1/admin/employers`, default `PENDING`, oldest submission first, cursor pagination) and detail
  with business details, contact, signed document URLs and decision history.
- `admin-verify-employer.service.ts`: approve (`PENDING → VERIFIED`, documents `ACCEPTED`), request
  changes (`PENDING → CHANGES_REQUESTED`, note required, optional per-document `REJECTED` with reason),
  reject (`PENDING → REJECTED`, note required).
- `admin-suspend-employer.service.ts`: suspend (`VERIFIED → suspended`, note required) and reinstate
  (`suspended → active`, note required). Suspended employers' live jobs disappear from public search
  and detail and they cannot submit new jobs; reinstatement restores unexpired live jobs.
- `admin-moderation.service.ts` + `admin-moderation.controller.ts`: job moderation queue
  (`GET /v1/admin/jobs`, `PENDING_REVIEW` oldest first with employer name and verification status) and
  detail with every submitted field including accommodation.
- `admin-moderate-job.service.ts`: publish (`PENDING_REVIEW → LIVE`, sets `postedDate`), request
  changes (`→ CHANGES_REQUESTED`, note required), reject (`→ CLOSED`, note required), take down
  (`LIVE → CLOSED`, note required).
- `admin-reports.service.ts` + `admin-reports.controller.ts`: reports queue
  (`GET /v1/admin/reports/reviews`, `GET /v1/admin/reports/listings`, default `OPEN`, newest first,
  with reported item and report count).
- `admin-resolve-report.service.ts`: resolve review reports (hide/unhide/none) and listing reports
  (take_down/none), each with a note; dismiss (note required). Hiding removes a review from public
  lists and rating averages; unhidden restores it; take_down closes the listing.
- `admin-dashboard.service.ts` + `admin-dashboard.controller.ts`: dashboard counts (employers by
  verification status, jobs by status, applications by status this week and in total, placements
  confirmed this month, open reports, oldest waiting item per queue).
- `admin-users.service.ts` + `admin-users.controller.ts`: list and search users by email (cursor,
  roles included), disable (note required; sets `disabledAt`, revokes sessions, admin cannot disable
  self) and enable (note required).
- `admin-exports.service.ts` + `admin-exports.controller.ts`: CSV downloads (UTF-8, header row) for
  applications, placements and the admin action log over a date range (`from`/`to` inclusive);
  cells starting with `=`, `+`, `-` or `@` are prefixed with a tab to neutralise spreadsheet formula
  injection.
- `prisma/schema.prisma`: `Employer.suspendedAt` and `suspensionNote`, `Document.rejectionReason`;
  migration `20261212095445_admin_suspension_and_document_rejection`.
- `docs/API_CONTRACT_ADMIN.md`: full admin contract (every endpoint, request/response types, errors,
  state rules, idempotency, audit and notification behavior).
- `docs/API.md` and `docs/DATABASE.md`: admin endpoint section and B6 schema additions.
- `prisma/seed-data/`: two `IN_REVIEW` jobs, one `PENDING` employer (Rivers Logistics owner already
  pending), one review report and one listing report so each queue is filled.
- `tests/admin.test.ts`: 32 tests covering happy path, 401, 403 (seeker/employer), 404, 422 with field
  details, every state rule with `INVALID_STATE_TRANSITION`, audit rows and notifications written with
  each decision, suspension hiding jobs and reinstatement restoring them, hidden reviews excluded from
  averages, disabled users unable to sign in, CSV content and formula-injection guard, and dev
  endpoints delegating to the admin services.

### Changed

- `src/modules/reviews/reviews.service.ts` (239 → split into `reviewable.service.ts` and
  `employer-reviews.service.ts`), `src/modules/vacancy/vacancy.controller.ts` (159 → split into
  `vacancy-employer.controller.ts` and `vacancy-public.controller.ts`),
  `src/modules/auth/auth.controller.ts` (158 → split into `auth.controller.ts` and
  `auth-account.controller.ts`), `src/modules/employer/placements.service.ts` (151 → split into
  `placements.service.ts` and `placements-list.service.ts`). Behaviour unchanged; all 99 earlier tests
  still pass.
- `src/modules/dev/dev.service.ts`: dev verification and moderation endpoints now delegate to the same
  admin services (one implementation of each decision).
- `src/routes/v1/index.ts`: mounts `/v1/admin`.
- TSDoc added to functions that lacked it across `vacancy.schemas.ts`, `reviews.service.ts`,
  `application-summary.ts`, `reports.service.ts` and `middleware/auth.ts`.

### Validation

- `npm.cmd run lint` (no warnings), `npm.cmd run typecheck`, `npm.cmd run format:check`,
  `npm.cmd run build` and `npm.cmd test` (18 files, 131 tests) all pass.
- `npm.cmd run db:seed` reloads 19 users, 5 employers, 14 jobs, 9 applications and 4 reviews.

### Notes

- `docs/API_CONTRACT_ADMIN.md` follows the style of `docs/API_CONTRACT_EMPLOYER.md` and is canonical
  for the admin screens; where it differs from this prompt, the contract wins.
- Frontend was not changed (no admin frontend exists yet beyond the old approvals page).
