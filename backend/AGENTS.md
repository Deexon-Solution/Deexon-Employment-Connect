# Backend agent rules

These rules apply to everything under `backend/`.

## Code style

- Use ESM (`"type": "module"`) with NodeNext resolution; relative imports end in `.js`.
- Use 2-space indentation, never tabs. Keep lines under 100 characters.
- Run `npx.cmd prettier --write` on every file you edit, then `npm.cmd run format:check`.
- Use braces on every `if`. One statement per line. Comment only the why.
- Keep files around 150 lines or less; split a module when it grows.

## Structure

- `src/routes/v1/index.ts` mounts every `/v1` router.
- Put each area in `src/modules/<area>/` with `*.routes.ts`, `*.controller.ts`, `*.service.ts` and
  `*.schemas.ts`.
- Shared code goes in `src/lib/` (`prisma.ts`, `logger.ts`, `errors.ts`).
- Cross-cutting Express middleware goes in `src/middleware/`.
- Tests go in `tests/`, one file per area or concern.

## Errors

- Throw `AppError` (or `NotFoundError` / `ValidationError`) from services and controllers.
- Every failure uses one flat JSON shape:
  `{ "code": string, "message": string, "requestId": string, "details"?: Record<string, string[]> }`.
- Zod failures become `400 VALIDATION_ERROR` with `details` keyed by field path.
- Unknown routes become `404 NOT_FOUND`. Unexpected errors become `500 INTERNAL_ERROR` and never
  leak stack traces outside development.

## Security and data

- Never open, print, commit or read a `.env` file. Use `.env.example` for documentation only.
- Never log passwords, cookies, authorization headers, tokens or request bodies.
- Read secrets from `src/config/env.ts`; do not read `process.env` directly in modules.
- CORS allows only `FRONTEND_ORIGIN`, with `credentials: true`.
- Validate every request input (body, query and params) with Zod before using it.
- The server derives the current user from the session, never from client-supplied ids (B1+).

## Tests

- Every route has at least one test covering success and one failure path.
- Use Vitest and Supertest; run `npm.cmd test`.
- Before finishing run `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run format:check`,
  `npm.cmd run build` and `npm.cmd test`.
