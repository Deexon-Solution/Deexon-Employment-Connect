# DX Connect API

The DX Connect backend is a Node.js REST API for the DX Connect job platform. The frontend in
`../frontend/` expects JSON over `/v1`, cookie-based sessions and one consistent error shape (see
`../docs/API_CONTRACT.md`).

This is B0: project setup, settings, errors, logging, a health check and tests. There are no domain
models or authentication yet; B1 adds the Prisma models.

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

3. Install dependencies and generate the Prisma client:

   ```bash
   npm install
   npm run db:generate
   ```

4. Start the development server:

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
| `npm run db:seed`      | Placeholder until B1 adds seed data.               |

`npm run build` expects the generated Prisma client, so run `npm run db:generate` first.

## Deployment note

Prisma 7 uses `prisma7.config.ts` (the filename this CLI version loads) and the
`@prisma/adapter-pg` driver adapter. The generated client lives in `src/generated/prisma` and is
git-ignored; regenerate it during install or CI.

## Folder structure

```text
backend/
├── prisma/
│   └── schema.prisma          # datasource + generator (no models yet)
├── prisma7.config.ts          # Prisma 7 CLI config and datasource URL
├── src/
│   ├── app.ts                 # Express app: security, CORS, logging, routes
│   ├── server.ts              # HTTP server and graceful shutdown
│   ├── config/env.ts          # Zod-validated environment settings
│   ├── lib/                   # prisma.ts, logger.ts, errors.ts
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
