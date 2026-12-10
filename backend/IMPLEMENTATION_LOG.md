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
