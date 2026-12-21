# Deploying DX Connect

The live site uses four free services:

| Part | Service | Notes |
|---|---|---|
| Database | Neon (PostgreSQL) | Region: AWS Europe Central (Frankfurt) |
| API | Render web service | Set up from `render.yaml`; sleeps after 15 idle minutes |
| Website | Vercel | Root directory `frontend`; forwards `/v1/*` to the API |
| Email | Brevo | HTTP API (Render's free plan blocks email ports) |

The browser only ever talks to the Vercel address. Vercel forwards `/v1/...` to Render,
so sign-in cookies are first-party and no cross-site settings are needed.

## Settings

### Render (API)
Set automatically by `render.yaml`: `NODE_ENV=production`, `TRUST_PROXY=2`,
`FILE_STORAGE=database`, `MAIL_PROVIDER=brevo`, `MAIL_FROM_NAME`, and fresh random
`SESSION_SECRET` and `FILE_SIGNING_SECRET`.

Fill in by hand:
- `DATABASE_URL`: the Neon connection string (keep `?sslmode=require`)
- `FRONTEND_ORIGIN`: the Vercel address, e.g. `https://dx-connect.vercel.app` (no trailing slash)
- `BREVO_API_KEY`: from Brevo, SMTP & API, API keys
- `MAIL_FROM`: the sender address verified in Brevo
- `SUPPORT_EMAIL`: where contact-form messages should go

Every deploy runs `prisma migrate deploy` before starting, so database changes apply by themselves.

### Vercel (website)
- Root directory: `frontend`
- `API_PROXY_URL`: the Render address, e.g. `https://dx-connect-api.onrender.com`
- `NEXT_PUBLIC_SITE_URL`: the Vercel address
- `NEXT_PUBLIC_USE_MOCKS`: `false`
- Do **not** set `NEXT_PUBLIC_API_URL` on Vercel.

## First admin account
Never run the demo seed on the live database. From the `backend` folder, with the Neon
connection string:

```
DATABASE_URL='<neon connection string>' ADMIN_EMAIL='you@example.com' ADMIN_PASSWORD='<12+ characters>' npm run admin:create
```

Running it again with the same email resets that admin's password and signs them out everywhere.

## Things to know
- The API sleeps after 15 minutes without visits; the first visit after that takes about a
  minute. A free uptime pinger hitting `/v1/health` every 10 minutes keeps it awake.
- Brevo's free plan sends 300 emails a day and adds a small "Sent with Brevo" line. Sending
  from a Gmail address may land in spam; a verified domain fixes this later.
- Uploaded documents are stored in the database (`StoredFile` table), up to 5 MB each.
