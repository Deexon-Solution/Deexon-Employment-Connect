<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## CODE STYLE

- Use 2-space indentation, never tabs.
- Every file you edit must be Prettier-formatted: after editing, run `npx.cmd prettier --write` on the files you changed.
- Keep one statement per line; no minified or single-line blocks.
- Keep lines under 100 characters.
- Use braces on every `if`.
- Do not leave commented-out code.
- Group imports: React and Next.js first, then third-party, then `@/` paths.

## Code rules (from the DX Connect rulebook)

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
