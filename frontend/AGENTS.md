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
- Use clear names, small components (under about 150 lines) and small functions.
- Comment only the why, never the what.
- Do not leave commented-out code.
- Group imports: React and Next.js first, then third-party, then `@/` paths.
