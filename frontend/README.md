# Deexon Employment Connect

Frontend for Deexon, a job marketplace for seekers and employers that does not
handle payments or wages. The app currently runs against local mock data in
`src/mocks` through the service layer in `src/services`.

## Requirements

- Node.js 20+
- npm

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo accounts are available in development for the seeker, employer, and admin
areas. The sign-in page shows the demo password when `NODE_ENV=development`.

## Scripts

```bash
npm run dev          # Start the development server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript without emitting files
npm run check        # Run lint and typecheck
npm run build        # Create a production build
npm run start        # Serve the production build
npm run format:check # Check formatting with Prettier
npm run format       # Write Prettier formatting
npm run check:mocks   # Validate mock data and relationships
```

## Environment

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` for the
deployed origin. It is used for canonical URLs, Open Graph metadata, `robots.txt`,
and the sitemap. Without it, the app falls back to `http://localhost:3000`.

Never commit `.env` files or production credentials.

## Structure

- `src/app` contains App Router routes, layouts, metadata, and route boundaries.
- `src/components` contains shared UI, layouts, and feature components.
- `src/services` contains the data-access boundary used by the UI.
- `src/mocks` contains local demo data used in place of a backend.
- `src/schemas` contains Zod validation schemas.
- `src/lib` contains shared formatting, constants, errors, and helpers.

## Development notes

- Public pages are server-rendered where possible; interactive pages use client
  components.
- `src/app/admin` is intentionally excluded from this frontend pass.
- Auth and data persistence are mocked and will be replaced by the real backend.
