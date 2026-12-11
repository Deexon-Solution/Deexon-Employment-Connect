# API reference

All endpoints live under `/v1`. Successful auth responses return a `user` object in the same shape
the frontend `User` type expects. Errors use the flat `{ code, message, requestId, details? }` body
described in `README.md`.

## Cookies and CSRF

- `dx_session` — HttpOnly session cookie, `Path=/`, `SameSite=Lax`, 30 days, `Secure` in production.
- `dx_csrf` — readable CSRF cookie set by `GET /v1/auth/csrf`.
- Mutating requests that send either cookie must send the matching `X-CSRF-Token` header. Requests
  with an `Origin` header must come from `FRONTEND_ORIGIN`.

## Auth endpoints

| Method | Path                                       | Notes                                                  |
| ------ | ------------------------------------------ | ------------------------------------------------------ |
| GET    | `/v1/auth/csrf`                            | Sets `dx_csrf`; returns `{ ok, csrfToken }`.           |
| GET    | `/v1/auth/session`                         | `{ user }`, or `{ user: null }` when signed out.       |
| POST   | `/v1/auth/sign-in` (`/login`)              | `{ email, password }` → `{ user }`.                    |
| POST   | `/v1/auth/sign-out` (`/logout`)            | Revokes the session and clears the cookie.             |
| POST   | `/v1/auth/register/seeker`                 | `{ fullName, email, phone?, password }` → 201.         |
| POST   | `/v1/auth/register` (`/register/employer`) | `{ role, businessName?, fullName?, email, password }`. |
| POST   | `/v1/auth/email-verification/confirm`      | `{ token }` → `{ ok, user }`.                          |
| POST   | `/v1/auth/email-verification/resend`       | `{ email? }` → 202 `{ ok }`, never reveals accounts.   |
| POST   | `/v1/auth/password-reset/request`          | `{ email }` → 202 `{ ok }`.                            |
| POST   | `/v1/auth/password-reset/confirm`          | `{ token, newPassword }` → `{ ok }`.                   |
| POST   | `/v1/auth/change-password`                 | Signed-in `{ currentPassword, newPassword }`.          |
| GET    | `/v1/auth/me` (`/v1/me`)                   | Signed-in user; 401 when signed out.                   |
| PATCH  | `/v1/me/active-role`                       | `{ role }`, only roles the account owns.               |
| POST   | `/v1/me/roles`                             | `{ role, fullName?, businessName? }` → `{ ok }`.       |

Prompt aliases are also mounted: `/v1/auth/verify-email`,
`/v1/auth/verify-email/resend`, `/v1/auth/forgot-password`, `/v1/auth/reset-password`,
`/v1/auth/switch-role` and `/v1/auth/roles`.

## User shape

```json
{
  "id": "usr-seeker",
  "email": "seeker@demo.com",
  "roles": ["seeker"],
  "activeRole": "seeker",
  "emailVerified": true,
  "seekerProfile": {
    "id": "profile-seeker",
    "userId": "usr-seeker",
    "fullName": "Amara Okafor",
    "phone": "+2348012345678",
    "location": "Lagos",
    "email": "seeker@demo.com",
    "needsAccommodation": true,
    "accommodationSharing": "shared_ok",
    "maxDistanceKind": "km",
    "maxDistanceKm": 5,
    "availableFrom": "2026-12-24",
    "education": "B.Sc. Computer Science",
    "experience": "Two years building web interfaces.",
    "skills": ["React", "TypeScript", "JavaScript"],
    "preferredCategories": ["Technology"],
    "documents": [
      {
        "id": "doc-cv",
        "name": "amara-okafor-cv.pdf",
        "type": "CV",
        "size": 420000,
        "status": "READY"
      }
    ]
  },
  "employerProfileId": "emp-lagos-works",
  "pendingBusinessName": "Acme Care"
}
```

`seekerProfile`, `employerProfileId` and `pendingBusinessName` are optional. A draft employer sees
`pendingBusinessName` until an admin verifies the business.

## Auth errors

| Status | Code                  | When                                                 |
| ------ | --------------------- | ---------------------------------------------------- |
| 400    | `INVALID_TOKEN`       | Verification/reset link was already used or unknown. |
| 400    | `INVALID_PASSWORD`    | Change-password current password is wrong.           |
| 401    | `AUTH_REQUIRED`       | No session for a signed-in route.                    |
| 401    | `SESSION_EXPIRED`     | A stale session cookie was sent.                     |
| 401    | `INVALID_CREDENTIALS` | Wrong email or password.                             |
| 403    | `ROLE_NOT_ALLOWED`    | The active role cannot use this route.               |
| 403    | `EMAIL_NOT_VERIFIED`  | The email must be verified first.                    |
| 403    | `FORBIDDEN`           | Untrusted origin or bad CSRF token.                  |
| 409    | `EMAIL_TAKEN`         | Email already has an account.                        |
| 410    | `TOKEN_EXPIRED`       | Verification (24h) or reset (1h) link expired.       |
| 422    | `VALIDATION_ERROR`    | Zod validation, including admin self-registration.   |
| 429    | `RATE_LIMITED`        | More than 10 attempts per minute.                    |

Rate limits apply per IP (plus email for sign-in) to sign-in, registration, resend and reset
requests. Reset and password changes revoke existing sessions.

## Local email

Verification and reset emails are written to `backend/.mail/` in development, with tokens redacted
from logs. Set `SMTP_URL` and `MAIL_FROM` to enable real delivery later. Links point at
`${FRONTEND_ORIGIN}/verify-email?token=…` and `${FRONTEND_ORIGIN}/reset-password?token=…`.

## Error format

Every failure returns `{ code, message, requestId, details? }`. Validation failures use
`422 VALIDATION_ERROR` with `details` keyed by field (`body`, `file`, nested paths). Disallowed
workflow transitions and duplicate reviews/keys use `409 CONFLICT` or `409 IDEMPOTENCY_CONFLICT`.
Malformed JSON is `422` with `details.body`.

| Status | Codes                                                     |
| ------ | --------------------------------------------------------- |
| 400    | `INVALID_TOKEN`, `INVALID_PASSWORD`                       |
| 401    | `AUTH_REQUIRED`, `SESSION_EXPIRED`, `INVALID_CREDENTIALS` |
| 403    | `ROLE_NOT_ALLOWED`, `EMAIL_NOT_VERIFIED`, `FORBIDDEN`     |
| 404    | `NOT_FOUND`                                               |
| 409    | `EMAIL_TAKEN`, `CONFLICT`, `IDEMPOTENCY_CONFLICT`         |
| 410    | `TOKEN_EXPIRED`                                           |
| 422    | `VALIDATION_ERROR`                                        |
| 429    | `RATE_LIMITED`                                            |
| 500    | `INTERNAL`                                                |

## Pagination

Lists return `{ items, pageInfo: { nextCursor, hasMore, total? } }`. Send `limit` (default 20, max 100) and the opaque `cursor` from the previous page. Cursors are base64 offsets and malformed
cursors restart at the first page.

## Employer profile

Signed-in users with the employer role. `GET /v1/employer/me` returns the profile or `null`.

| Method | Path                                  | Body / response                            |
| ------ | ------------------------------------- | ------------------------------------------ |
| GET    | `/v1/employer/me`                     | `EmployerProfile \| null`                  |
| PUT    | `/v1/employer/me`                     | `BusinessSetupInput` → `EmployerProfile`   |
| POST   | `/v1/employer/me/documents`           | Multipart file or `{ name, kind, size }`   |
| DELETE | `/v1/employer/me/documents/{id}`      | — → `EmployerProfile`                      |
| POST   | `/v1/employer/me/verification/submit` | — → `EmployerProfile` (moves to `PENDING`) |

`BusinessSetupInput` uses the contract fields (`businessName`, `industry`, `description`, `address`,
`city`, `state`, `contactName`, `contactPhone`, `contactEmail`, `website?`). `contactPhone` must
match `^(\+234|0)[789]\d{9}$`. `PUT` creates the employer row when missing. Renaming a verified
business returns it to `PENDING`.

Document uploads accept `multipart/form-data` with a single `file` field plus `name` and `kind`
(`CAC_CERTIFICATE`, `ID`, `OTHER`); PDF, JPG and PNG up to 5 MB are verified by content. The
contract's metadata-only JSON `{ name, kind, size }` is also accepted for compatibility. Submitting
verification requires a complete profile and at least one non-rejected document; wrong states use
`409 CONFLICT`.

## Employer vacancies

All routes require the employer role and scope rows to the session's employer.

| Method | Path                                            | Notes                                            |
| ------ | ----------------------------------------------- | ------------------------------------------------ |
| GET    | `/v1/employer/vacancies?status=&limit=&cursor=` | `Page<EmployerVacancy>`; `status` is moderation. |
| POST   | `/v1/employer/vacancies`                        | Partial draft body → 201 `EmployerVacancy`.      |
| GET    | `/v1/employer/vacancies/{id}`                   | 404 when another employer owns it.               |
| PATCH  | `/v1/employer/vacancies/{id}`                   | Merge partial fields into a draft.               |
| POST   | `/v1/employer/vacancies/{id}/submit`            | Validate and move to `PENDING_REVIEW`.           |
| POST   | `/v1/employer/vacancies/{id}/close`             | Only `LIVE` → `CLOSED`, else `409`.              |
| POST   | `/v1/employer/vacancies/{id}/duplicate`         | Copy form fields into a new `DRAFT`.             |

`EmployerVacancy` matches `EmployerVacancy` in the frontend: same fields as `Vacancy` plus
`requirements`, `moderationStatus`, `moderationNote?`, `applicantCounts`, `updatedAt`, and
`draftInput?` while the job is `DRAFT` or `CHANGES_REQUESTED`. Submission requires a `VERIFIED`
business and a complete body; missing fields return `422` details. Job types are sent as
`Full-time`, `Part-time`, `Contract`, `Internship`.

Writes honour `Idempotency-Key`: a repeated key with the same body replays the stored 2xx response;
the same key with a different body returns `409 IDEMPOTENCY_CONFLICT`; failures are never stored.
Keys expire after 24 hours and are skipped for anonymous and multipart requests.

## Public reads

Guest-accessible unless noted. Signed-in callers also get `saved`, `applied` and `ownVacancy`.

| Method | Path                       | Notes                                                     |
| ------ | -------------------------- | --------------------------------------------------------- |
| GET    | `/v1/vacancies`            | Live jobs; filters below.                                 |
| GET    | `/v1/vacancies/{idOrSlug}` | Live job plus employer summary, or `404`.                 |
| GET    | `/v1/employers/{id}`       | Public employer summary (`id`, `name`, `description`, …). |
| GET    | `/v1/categories`           | `{ items: [{ name, slug }] }`.                            |
| GET    | `/v1/skills?q=&limit=`     | `{ items: string[] }`.                                    |

Filters: `search` (title, description, employer), `category`, `location`, `jobType`, `skills`
(comma-separated, any match), `accommodationProvided=true|false`, `accommodationSharing`,
`accommodationCost`, `distance`, `maxDistanceKm`, plus `limit` and `cursor`. Live jobs whose closing
date has passed are closed before every list/detail read, so they disappear from public results.

## Development moderation

Mounted only when `NODE_ENV` is not `production`; returns `404` in production builds. These
simulate the admin console for the demo and are not authenticated.

| Method | Path                                  | Body                                                           |
| ------ | ------------------------------------- | -------------------------------------------------------------- |
| POST   | `/v1/dev/employers/{id}/verification` | `{ status: VERIFIED \| REJECTED \| CHANGES_REQUESTED, note? }` |
| POST   | `/v1/dev/vacancies/{id}/moderation`   | `{ status: LIVE \| CHANGES_REQUESTED \| CLOSED, note? }`       |
