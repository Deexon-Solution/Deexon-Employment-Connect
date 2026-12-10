# Deexon Employment Connect

Deexon Employment Connect is a job platform for Nigeria that connects job seekers and employers.
It is a connection platform only: it does not process payments, hourly pay, payouts, or referral rewards.
The MVP is frontend-first and runs on typed mock data behind `src/services`, with no AI.

## Rules

- Read `frontend/AGENTS.md` first.
- Use `npm.cmd` on Windows.
- Do not touch `src/app/admin`.
- No git commits, no push, no `npm audit fix`, and no new packages unless the task says so.
- Never open `.env` files.
- Components never import `src/mocks` or call `fetch`; they use `src/services` through TanStack Query.
- Tokens only: no raw colors, no `dark:` classes.
- Fonts: Syne (display), Inter (body), JetBrains Mono (small tags).
- Every list or form has loading, empty and error states.
- Mobile first, works in light and dark mode.
- Vacancy titles use normal capitalisation.
- Money is shown in Naira, never as hourly pay.

## Folder map

```text
.
├── .github/             # CI, PR and issue templates, Copilot instructions
├── .editorconfig
├── README.md
├── BLUEPRINT.md         # Reference research blueprint (not the product)
├── FRONTEND_OVERVIEW.md
└── frontend/
    ├── public/          # Static assets
    ├── src/
    │   ├── app/         # App Router routes (auth, seeker, vacancies, public pages)
    │   ├── components/  # UI kit, shells, vacancy components
    │   ├── lib/         # Status transitions
    │   ├── mocks/       # Typed mock data (only used by services)
    │   ├── schemas/     # Zod schemas
    │   ├── services/    # Service layer consumed by components
    │   └── types/       # Shared TypeScript types
    ├── package.json
    └── ...
```

## How to run

```bash
cd frontend
npm.cmd install
npm.cmd run dev
```

Then open http://localhost:3000.

## Connecting the backend

Follow the migration plan in `docs/API_CONTRACT.md` in this order. Keep
`NEXT_PUBLIC_USE_MOCKS=true` until each step works against the API.

1. Freeze the contract and add shared response schemas, query keys and mock-response tests.
2. Add the service-selection seam and pilot one read-only call end to end.
3. Harden `apiRequest` with CSRF, timeout/abort, error details, 401 handling and response validation.
4. Add missing query keys and cache invalidation, then convert data pages to TanStack Query.
5. Replace synchronous render-time helpers with embedded `employer`/`saved` fields.
6. Switch auth to cookie-session restore, sign-in, sign-up, sign-out, active role, verification and password reset.
7. Switch public vacancy, employer, skills and filter reads; remove viewer ids and add cursor pagination.
8. Switch seeker profile reads/writes, debounce autosave and add document upload/delete.
9. Switch saved vacancies to desired-state `PUT`/`DELETE` with optimistic rollback.
10. Switch application apply/list/detail/withdraw/offer/placement flows with idempotency and invalidation.
11. Switch matches to server scoring and reasons.
12. Switch notifications, preferences and listing reports.
13. Switch reviews with server-derived employers and duplicate/placement rules.
14. Remove mock-only paths, then run lint, mock checks, builds and contract tests against the API.

Set `NEXT_PUBLIC_USE_MOCKS=false` and `NEXT_PUBLIC_API_URL` in the deployment
environment only after the switch is verified. Server-side public reads use the
API base URL without browser cookies.

## Branch rules

- `main` and `dev` are protected.
- One branch per task.
- Pull requests only; no direct pushes.

## Progress

See [frontend/IMPLEMENTATION_LOG.md](frontend/IMPLEMENTATION_LOG.md) for the current state.
