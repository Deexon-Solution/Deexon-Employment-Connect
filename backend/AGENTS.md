# Backend agent rules

These rules apply to everything under `backend/`.

## Code style

- Use ESM (`"type": "module"`) with NodeNext resolution; relative imports end in `.js`.
- Use 2-space indentation, never tabs. Keep lines under 100 characters.
- Run `npx.cmd prettier --write` on every file you edit, then `npm.cmd run format:check`.
- Use braces on every `if`. One statement per line.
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

## API contract

- Follow `docs/API_CONTRACT.md` and `docs/API_CONTRACT_EMPLOYER.md` exactly: error body
  `{ code, message, requestId, details? }`, 422 for validation, 409 for conflicts, list responses as
  `{ items, pageInfo }` with `limit` (default 20, max 100) and `cursor`, honour `Idempotency-Key` on writes.
- Always take the user and the employer from the session, never from an id sent by the browser.
- Never start a server or any long-running process yourself; the lead runs live checks.

## Code rules (from the DX Connect rulebook)

In the backend, READ-1's component limit and NAME-4/NAME-5/READ-7 do not apply; route handlers, services and
middleware follow the function rules.

These rules apply to every file you create or change from now on. Existing code is brought up to them in a
separate clean-up pass, so do not rewrite untouched files. MUST rules are required; a SHOULD rule may be broken
only with a code comment that gives the reason.

### Naming

- NAME-1 MUST: camelCase for variables, functions, parameters and properties; PascalCase for components and
  types; UPPER_SNAKE_CASE only for module-level constants.
- NAME-2 MUST: booleans start with is, has, should, can, did or will (`isMenuOpen`, `hasUnpaidInvoices`).
- NAME-3 MUST: functions start with a verb (`fetchVacancies`, `formatPay`); components and types are nouns.
- NAME-4 MUST: event handlers are `handle<Action>` (`handleSaveClick`); callback props are `on<Action>`, named for
  the domain action (`onShortlist`).
- NAME-5 MUST: use the `use` prefix if and only if the function calls a hook.
- NAME-6 MUST: no single-letter names except `i`/`j` in numeric loops, `_` for unused values and `T`/`K`/`V` type
  parameters. Write `event`, not `e`; `error`, not `err`; name sort arguments (`first`, `second`), not `a`, `b`.
- NAME-7 MUST: no vague names: `data`, `info`, `temp`, `tmp`, `obj`, `val`, `res`, `cb`, `item2`, `stuff`. No
  type prefixes (`strName`). Rename library generics: `const { data: vacancies } = useQuery(...)`. Object fields
  that mirror an external API are exempt.
- NAME-8 MUST: acronyms are words: `userId`, `apiUrl`, `parseJson`, never `userID`.
- NAME-9 MUST: no `I`/`T`/`E` prefixes on types: `User`, not `IUser`.
- NAME-10 MUST: files and folders are kebab-case (`job-card.tsx`, `use-vacancies.ts`). Framework names
  (`page.tsx`, `[id]`) are exempt.
- NAME-11 MUST: named exports only, except files the framework requires to default-export (pages, layouts).
- NAME-12 MUST: names are one to four meaningful words. No filler words: Data, Info, Object, Value, Item,
  Manager, Helper, Util, Handler (outside `handleX`), Thing.
- NAME-13 MUST: do not repeat context: `user.name`, not `user.userName`; in `vacancy-service.ts`, `fetchById`, not
  `fetchVacancyByVacancyId`.
- NAME-14 MUST: use the domain's words: vacancy, employer, applicant, offer, placement, accommodation; never
  `record`, `entry` or `element` when a domain word exists.
- NAME-15 MUST: include the unit when a number has one: `timeoutMs`, `distanceKm`, `salaryNaira`.
- NAME-16 SHOULD: collections are plural (`vacancies`), one member is singular (`vacancy`); maps are named for
  both sides (`vacancyById`).

### Comments and documentation

- DOC-1 MUST: every named function, component, hook, server action, route handler, exported type and non-obvious
  exported constant has a `/** */` TSDoc block, exported or not. Exempt: private helpers of 3 lines or fewer
  whose name already says everything.
- DOC-2 MUST: the summary is one sentence starting with a verb ("Fetches…", "Renders…", "Moves…") and says what
  the name cannot: purpose, side effects, caching, units. A comment that only repeats the name fails review.
- DOC-3 MUST: no `{type}` in doc comments. Use `@param name - meaning` only when it adds information, `@returns`
  when the result is not obvious (null cases, units) and `@throws` for every error the function throws.
- DOC-4 SHOULD: add `@example` to shared utilities and hooks, `@remarks` for caveats, `@deprecated` naming the
  replacement.
- DOC-5 MUST: document each props field (and each request or response field in shared types) with `/** */` on
  the property.
- DOC-6 MUST: inline `//` comments explain why (a business rule, a workaround), never what the next line does.
- DOC-7 MUST: TODOs are `// TODO(TICKET-123): action`. No commented-out code.

### Readable code

- READ-1 MUST: functions at most 50 lines, components at most 80 (not counting blanks and comments), complexity at
  most 10, nesting at most 3 levels. Split larger ones into named helpers or subcomponents. Files stay about
  150 lines or less.
- READ-2 MUST: at most 3 positional parameters; beyond that, take one typed options object.
- READ-3 MUST: no nested ternaries; use early returns, a lookup `Record` or a `switch`.
- READ-4 MUST: guard clauses for edge cases, but in components and hooks call every hook before the first return.
- READ-5 MUST: no magic numbers or strings; name them as constants with the unit (`RETRY_DELAY_MS`). -1, 0 and 1
  are exempt.
- READ-6 MUST: no clever one-liners: no `&&`/`||` for side effects, no comma operators, no `reduce` with spread
  where `map`/`filter` or a loop reads more plainly, no getters or setters that hide side effects.
- READ-7 MUST: one component per file, except small private subcomponents used only in that file. Never define a
  component inside another component.
- READ-8 SHOULD: order imports: packages, then `@/` aliases, then relative paths, then styles and assets.

### Review

Before you finish any task, check every file you created or changed against these rules and list any rule you
broke on purpose, with the reason.
