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

- Prisma 7.10.1 loads `prisma7.config.ts`, so that is the config filename used instead of
  `prisma.config.ts`. The generated client is git-ignored and must be regenerated after install.
