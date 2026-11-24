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

## Branch rules

- `main` and `dev` are protected.
- One branch per task.
- Pull requests only; no direct pushes.

## Progress

See [frontend/IMPLEMENTATION_LOG.md](frontend/IMPLEMENTATION_LOG.md) for the current state.
