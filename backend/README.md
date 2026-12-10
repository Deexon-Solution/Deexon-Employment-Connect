# DX Connect API

The DX Connect backend is a Node.js REST API for the DX Connect job platform. The frontend in
`../frontend/` expects JSON over `/v1`, cookie-based sessions and one consistent error shape (see
`../docs/API_CONTRACT.md`).

This is B2: the B0/B1 foundation (settings, errors, logging, health check, Prisma schema, migration
and demo seed) plus accounts and sessions � sign-up by role, sign-in and sign-out, cookie sessions
with CSRF, email verification, password reset, rate limiting and their tests.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer

## Setup

1. Install PostgreSQL, start it, and create an empty database named `dxconnect`:

   ```sql
   CREATE DATABASE dxconnect;
   ```

2. Copy `.env.example` to `.env` and fill in every value. Never commit `.env`.

   ```text
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/dxconnect
   ```

3. Create a separate test database and add `TEST_DATABASE_URL` to `.env`:

   ```sql
   CREATE DATABASE dxconnect_test;
   ```

   Tests stop unless this points to a database other than `DATABASE_URL`.

4. Install dependencies and generate the Prisma client:

   ```bash
   npm install
   npm run db:generate
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

The API listens on `http://localhost:4000` by default. Check it with `GET /v1/health`:

```json
{ "status": "ok", "db": "ok" }
```

If `SELECT 1` fails the endpoint returns `503` with `{ "status": "error", "db": "down" }`.

## Scripts

| Script                 | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Run the API with `tsx watch`.                      |
| `npm run build`        | Type-check and compile to `dist/`.                 |
| `npm run start`        | Run the compiled API from `dist/`.                 |
| `npm run lint`         | ESLint (flat config).                              |
| `npm run typecheck`    | `tsc --noEmit`.                                    |
| `npm run format`       | Format with Prettier.                              |
| `npm run format:check` | Check formatting.                                  |
| `npm test`             | Run the Vitest + Supertest suite.                  |
| `npm run db:migrate`   | `prisma migrate dev` (needs a reachable database). |
| `npm run db:generate`  | Generate the Prisma client into `src/generated/`.  |
| `npm run db:studio`    | Open Prisma Studio.                                |
| `npm run db:seed`      | Reset demo data and load the seed fixtures.        |

`npm run build` expects the generated Prisma client, so run `npm run db:generate` first.

## Database

The schema lives in `prisma/schema.prisma` and covers users, roles, sessions, seeker profiles,
employers, documents, jobs, accommodation, skills, applications and their status changes,
interviews, offers, placements, reviews, reports, saved jobs, notifications and admin actions.
Every table has `createdAt` and `updatedAt`, and foreign keys plus common filter/sort columns are
indexed. See `docs/DATABASE.md` for a table-by-table summary.

1. Create the database (step 1 above) and set `DATABASE_URL` in `.env`.
2. Apply migrations: `npm run db:migrate`
3. Load demo data: `npm run db:seed`
4. Browse data: `npm run db:studio`

The seed is idempotent: it clears the domain tables and reloads the fixtures from
`prisma/seed-data/`. It creates the demo accounts `seeker@demo.com`, `employer@demo.com`,
`both@demo.com` and `admin@demo.com`; they all use the same password as the frontend demo
(`Password123!`). To rebuild from scratch, run `npx prisma migrate reset` (destructive).

## Auth

Accounts live under `/v1/auth` and the signed-in profile under `/v1/me`; the canonical list is in
[`docs/API.md`](docs/API.md). Sign-up creates a seeker profile or a draft employer, sends a
verification email and starts a session. Sessions use the HttpOnly `dx_session` cookie
(`SameSite=Lax`, 30 days, `Secure` in production). `GET /v1/auth/csrf` sets the readable `dx_csrf`
cookie; clients that hold it must echo it in `X-CSRF-Token` on mutating requests, and requests with
an `Origin` header must come from `FRONTEND_ORIGIN`.

Verification links last 24 hours and reset links 1 hour; both are single use and stored hashed.
Resetting a password or changing it revokes other sessions. In development, emails are written to
`backend/.mail/` (git-ignored) and tokens are redacted from logs. Set `SMTP_URL` and `MAIL_FROM`
later for real delivery. Sign-in, registration, resend and reset requests are capped at 10 per
minute with `429 RATE_LIMITED`.

## Deployment note

Prisma 7 uses `prisma.config.ts` and the `@prisma/adapter-pg` driver adapter. The generated client
lives in `src/generated/prisma` and is git-ignored; regenerate it during install or CI.

## Folder structure

```text
backend/
├── prisma/
│   ├── schema.prisma          # datasource, generator, enums and models
│   ├── migrations/            # applied SQL migrations
│   ├── seed.ts                # clears and reloads demo fixtures
│   └── seed-data/             # users, employers, jobs, applications, reviews
├── docs/DATABASE.md           # table-by-table summary
├── prisma.config.ts           # Prisma 7 CLI config and datasource URL
├── src/
│   ├── app.ts                 # Express app: security, CORS, logging, routes
│   ├── server.ts              # HTTP server and graceful shutdown
│   ├── config/env.ts          # Zod-validated environment settings
│   ├── lib/                   # prisma.ts, password.ts, logger.ts, errors.ts
│   ├── middleware/            # request id, logger, validate, not-found, errors
│   ├── modules/<area>/        # routes, controller, service, schemas
│   ├── routes/v1/index.ts     # mounts the /v1 routers
│   └── generated/prisma/      # Prisma client output (git-ignored)
└── tests/                     # Vitest + Supertest
```

## Error shape

Every failure returns the same flat body:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "The request is invalid.",
  "requestId": "…",
  "details": { "name": ["Name is required."] }
}
```

`details` is optional. Unknown routes return `404` with code `NOT_FOUND`, Zod failures return `400`
with code `VALIDATION_ERROR`, and unexpected failures return `500` with code `INTERNAL_ERROR` (no
stack trace in production).
