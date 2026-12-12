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

## Seeker applications

Signed-in seekers with a verified email. Scope rows to the session's seeker.

| Method | Path                                         | Body / response                                 |
| ------ | -------------------------------------------- | ----------------------------------------------- |
| POST   | `/v1/me/applications`                        | `{ vacancyId, coverNote? }` → 201 `Application` |
| GET    | `/v1/me/applications?status=&limit=&cursor=` | `Page<Application>`, newest first               |
| GET    | `/v1/me/applications/{id}`                   | `Application`; 404 for another seeker's row     |
| POST   | `/v1/me/applications/{id}/withdraw`          | `Application`; only from allowed statuses       |
| POST   | `/v1/me/applications/{id}/offer/accept`      | `Application`; creates the placement record     |
| POST   | `/v1/me/applications/{id}/offer/decline`     | `Application`; status `OFFER_DECLINED`          |
| POST   | `/v1/me/applications/{id}/placement/confirm` | `Application`; records the seeker started work  |

`POST /v1/me/applications` returns `403 EMAIL_NOT_VERIFIED` for unverified seekers,
`422 PROFILE_INCOMPLETE` with `details` for missing profile fields, `409 VACANCY_CLOSED` when the
vacancy is not `LIVE` or its closing date passed, `409 OWN_VACANCY` for the seeker's own employer's
vacancy, and `409 DUPLICATE_APPLICATION` when one already exists. It creates the application with
status `SUBMITTED`, the first status-history row, and a notification plus email to the employer.

The application detail omits the employer's private status-history notes. The seeker types see
`statusHistory`, `interview`, `offer` and `placement` as expected.

## Employer applicants

Signed-in employers. Scope rows to the employer's own vacancies only.

| Method | Path                                                         | Body / response                                                               |
| ------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| GET    | `/v1/employer/applications?vacancyId=&stage=&limit=&cursor=` | `Page<Applicant>`, newest first                                               |
| GET    | `/v1/employer/applications/{id}`                             | `Applicant`; 404 for another employer's applicant                             |
| PATCH  | `/v1/employer/applications/{id}/status`                      | `{ to, note? }` → `Applicant`; only `UNDER_REVIEW`, `SHORTLISTED`, `REJECTED` |
| PUT    | `/v1/employer/applications/{id}/interview`                   | `{ date, time, mode, notes }` → interview                                     |
| POST   | `/v1/employer/applications/{id}/interview/complete`          | `{}` → interview, moves to `INTERVIEW_COMPLETED`                              |
| POST   | `/v1/employer/applications/{id}/offer`                       | `{ role, salaryTerms, startDate, accommodationTerms }` → offer                |
| GET    | `/v1/employer/applications/interviews`                       | upcoming and past interviews                                                  |
| GET    | `/v1/employer/applications/offers`                           | offers, optionally filtered by `stage`/`status`                               |
| POST   | `/v1/employer/applications/{id}/placement/confirm`           | `{}` → placement, sets the employer confirmation                              |
| GET    | `/v1/employer/applications/placements`                       | placements with both confirmations                                            |

`stage` uses the frontend pipeline mapping: `NEW` (`SUBMITTED`, `UNDER_REVIEW`), `SHORTLISTED`,
`INTERVIEW` (`INTERVIEW_SCHEDULED`, `INTERVIEW_COMPLETED`), `OFFER`, `PLACED`, `NOT_SELECTED`
(`REJECTED`, `WITHDRAWN`, `OFFER_DECLINED`).

The `Applicant` shape nests the seeker summary, CV documents (viewable through a signed
`/v1/files/{token}` link) and the employer's private status-history notes. Private notes are never
returned to the seeker.

Every status change writes an `ApplicationStatusEvent` row and a notification for the other side in
the same database transaction; email is sent after the transaction succeeds and a failed email is
logged, not fatal. The `Idempotency-Key` header applies to writes: a repeated key replays the stored
response and never creates a second resource.

## Seeker profile

Signed-in seekers. The profile carries a `version` used for optimistic concurrency on updates.

| Method | Path                    | Body / response                                |
| ------ | ----------------------- | ---------------------------------------------- |
| GET    | `/v1/me/seeker-profile` | `SeekerProfile` with `version`                 |
| PUT    | `/v1/me/seeker-profile` | Partial `SeekerProfileInput` → `SeekerProfile` |

Example request:

```json
PUT /v1/me/seeker-profile
{ "phone": "+2348012345678", "about": "Experienced care worker." }
```

Example response:

```json
{
  "id": "profile-seeker",
  "userId": "usr-seeker",
  "fullName": "Amara Okafor",
  "phone": "+2348012345678",
  "location": "Lagos",
  "about": "Experienced care worker.",
  "version": 1
}
```

An update with a stale `version` returns `409 CONFLICT` with the current profile in `details`.
Profile completeness is computed on the server as `{ percent, missing: [{ key, label, href }] }` and
applications return `422 PROFILE_INCOMPLETE` when the profile is incomplete.

## Seeker documents (CV and certificates)

Signed-in seekers. Uploads are multipart, seeker kinds only, PDF/JPG/PNG, max 5 MB.

| Method | Path                        | Body / response                        |
| ------ | --------------------------- | -------------------------------------- |
| GET    | `/v1/me/documents`          | `Document[]`                           |
| POST   | `/v1/me/documents`          | Multipart `{ file, name, kind }` → 201 |
| GET    | `/v1/me/documents/{id}/url` | `{ url, expiresAt }`                   |
| DELETE | `/v1/me/documents/{id}`     | — → 204                                |

## Skills

| Method | Path                   | Body / response               |
| ------ | ---------------------- | ----------------------------- |
| GET    | `/v1/skills?q=&limit=` | `{ items: string[] }`, max 20 |

## Saved jobs

Signed-in seekers. `PUT` saves and `DELETE` unsaves (desired state, safe to repeat). Listing returns
saved vacancies with the same filters as public search; every vacancy in lists and details carries
`saved` for a signed-in seeker.

| Method | Path                          | Body / response                    |
| ------ | ----------------------------- | ---------------------------------- |
| GET    | `/v1/me/saved-vacancies`      | `Page<Vacancy>` with `saved: true` |
| PUT    | `/v1/me/saved-vacancies/{id}` | `{ saved: true }`                  |
| DELETE | `/v1/me/saved-vacancies/{id}` | 204                                |
| GET    | `/v1/me/saved-vacancy-ids`    | `{ saved: string[] }`              |

## Matches

Signed-in seekers. Scores each live vacancy on the server (skills, location, job type,
accommodation needs) and returns `{ vacancy, score, reasons }` sorted by score, with `showAll` and
the same filters as public search.

| Method | Path                                     | Body / response                |
| ------ | ---------------------------------------- | ------------------------------ |
| GET    | `/v1/me/matches?showAll=&limit=&cursor=` | `{ items: Match[], pageInfo }` |

`Match` = `{ vacancy, score, reasons: string[] }`. The seeker is always taken from the session.

## Notifications

Signed-in users, scoped to the active role and the user's own notifications, newest first.

| Method | Path                                  | Body / response           |
| ------ | ------------------------------------- | ------------------------- |
| GET    | `/v1/me/notifications?limit=&cursor=` | `Page<Notification>`      |
| GET    | `/v1/me/notifications/unread-count`   | `{ count }`               |
| POST   | `/v1/me/notifications/{id}/read`      | `{}` → `Notification`     |
| POST   | `/v1/me/notifications/read-all`       | `{}`                      |
| GET    | `/v1/me/notification-preferences`     | `{ items: Preference[] }` |
| PUT    | `/v1/me/notification-preferences`     | `{ items: Preference[] }` |

Only known channels and types may be updated; anything else returns `422 VALIDATION_ERROR`.

## Reviews

Seeker reviews employer and employer reviews worker. The employer is taken from the confirmed
placement, never the request body. One review per placement per side.

| Method | Path                                         | Body / response                          |
| ------ | -------------------------------------------- | ---------------------------------------- |
| GET    | `/v1/me/reviews/reviewable-placements`       | `{ items: Placement[] }` (seeker)        |
| POST   | `/v1/me/reviews`                             | `{ placementId, rating, comment }` → 201 |
| GET    | `/v1/me/reviews`                             | `{ items: Review[] }` (seeker)           |
| GET    | `/v1/employer/reviews/reviewable-placements` | `{ items: Placement[] }` (employer)      |
| POST   | `/v1/employer/reviews`                       | `{ placementId, rating, comment }` → 201 |
| GET    | `/v1/employer/reviews`                       | `{ items: Review[] }` (employer)         |

`rating` is 1–5. An unconfirmed placement returns `409 CONFLICT`; a duplicate review returns
`409 CONFLICT`; naming an employer that does not own the placement returns `404 NOT_FOUND`.

Example request (seeker):

```json
POST /v1/me/reviews
{ "placementId": "placement-review", "rating": 5, "comment": "Great place to work." }
```

## Public employer reviews

| Method | Path                         | Body / response                                                             |
| ------ | ---------------------------- | --------------------------------------------------------------------------- |
| GET    | `/v1/employers/{id}/reviews` | `{ items, averageRating, reviewCount }`, visible reviews only, newest first |

Hidden reviews are excluded from the average and count.

## Reports

Signed-in users. Reports a review or a listing for moderation. Each creates an `OPEN` report and no
notification. Repeating the same report returns the existing report.

| Method | Path                             | Body / response                   |
| ------ | -------------------------------- | --------------------------------- |
| POST   | `/v1/reviews/{reviewId}/reports` | `{ reason, details? }` → `Report` |
| POST   | `/v1/vacancies/{jobId}/reports`  | `{ reason, details? }` → `Report` |

`reason` is one of `spam_or_scam`, `offensive_or_abusive`, `fake_or_misleading`, `other`.
Example:

```json
POST /v1/reviews/{reviewId}/reports
{ "reason": "offensive_or_abusive", "details": "It was rude." }
```

## Contact

Public. Validates, sends the message to support through the mailer and rate-limits by IP.

| Method | Path          | Body / response                                    |
| ------ | ------------- | -------------------------------------------------- |
| POST   | `/v1/contact` | `{ name, email, topic, message }` → `{ ok: true }` |

`topic` is one of `job-seeker-help`, `employer-help`, `report`, `privacy-request`, `other`.
Returns `422 VALIDATION_ERROR` with field details for invalid input and `429 RATE_LIMITED` above the
limit.

## Admin endpoints

Every route below lives under `/v1/admin`, requires the signed-in user's active role to be `ADMIN`
(`403 ROLE_NOT_ALLOWED` otherwise), takes the admin from the session, writes an `AdminAction` audit row
and a user notification in the same transaction as the change, sends email after the transaction, and
honours `Idempotency-Key` on writes. A move that is not allowed returns `409 INVALID_STATE_TRANSITION`.

### Employer verification

| Method | Path                                         | Body / response                                                                                 |
| ------ | -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| GET    | `/v1/admin/employers?status=&limit=&cursor=` | `Page<AdminEmployer>`; `status` defaults to `PENDING`, oldest submission first                  |
| GET    | `/v1/admin/employers/{id}`                   | `AdminEmployerDetail` with business details, contact, signed document URLs and decision history |
| POST   | `/v1/admin/employers/{id}/verify`            | `{ note? }` → `PENDING → VERIFIED`; documents `ACCEPTED`                                        |
| POST   | `/v1/admin/employers/{id}/changes-requested` | `{ note, documentRejections? }` → `PENDING → CHANGES_REQUESTED`; `note` required                |
| POST   | `/v1/admin/employers/{id}/reject`            | `{ note }` → `PENDING → REJECTED`; `note` required                                              |
| POST   | `/v1/admin/employers/{id}/suspend`           | `{ note }` → suspends a `VERIFIED` employer; `note` required                                    |
| POST   | `/v1/admin/employers/{id}/reinstate`         | `{ note }` → reinstates a suspended employer; `note` required                                   |

While suspended, the employer's live jobs disappear from public search and detail and they cannot submit new jobs; reinstatement brings unexpired live jobs back.

### Job moderation

| Method | Path                                    | Body / response                                                                                     |
| ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| GET    | `/v1/admin/jobs?limit=&cursor=`         | `Page<ModeratedJob>`; `PENDING_REVIEW` jobs oldest first with employer name and verification status |
| GET    | `/v1/admin/jobs/{id}`                   | `ModeratedJobDetail`; every submitted field including accommodation                                 |
| POST   | `/v1/admin/jobs/{id}/publish`           | `{ note? }` → `PENDING_REVIEW → LIVE`, sets `postedDate`                                            |
| POST   | `/v1/admin/jobs/{id}/changes-requested` | `{ note }` → `PENDING_REVIEW → CHANGES_REQUESTED`; `note` required                                  |
| POST   | `/v1/admin/jobs/{id}/reject`            | `{ note }` → `PENDING_REVIEW → CLOSED`; `note` required                                             |
| POST   | `/v1/admin/jobs/{id}/take-down`         | `{ note }` → `LIVE → CLOSED`; `note` required                                                       |

### Reports

| Method | Path                                                | Body / response                                           |
| ------ | --------------------------------------------------- | --------------------------------------------------------- |
| GET    | `/v1/admin/reports/reviews?status=&limit=&cursor=`  | `Page<Report>`; `status` defaults to `OPEN`, newest first |
| GET    | `/v1/admin/reports/listings?status=&limit=&cursor=` | `Page<Report>`; `status` defaults to `OPEN`, newest first |
| POST   | `/v1/admin/reports/reviews/{id}/resolve`            | `{ action: hide                                           | unhide                         | none, note }`; `note` required |
| POST   | `/v1/admin/reports/reviews/{id}/dismiss`            | `{ note }` → `DISMISSED`; `note` required                 |
| POST   | `/v1/admin/reports/listings/{id}/resolve`           | `{ action: take_down                                      | none, note }`; `note` required |
| POST   | `/v1/admin/reports/listings/{id}/dismiss`           | `{ note }` → `DISMISSED`; `note` required                 |

Hiding a review removes it from public lists and rating averages; unhidden restores it. `take_down` closes the listing.

### Monitoring

| Method | Path                  | Body / response                                                                                                                                                                                  |
| ------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/v1/admin/dashboard` | `DashboardCounts`: employers by verification status, jobs by status, applications by status this week and in total, placements confirmed this month, open reports, oldest waiting item per queue |

### Users

| Method | Path                                     | Body / response                                                   |
| ------ | ---------------------------------------- | ----------------------------------------------------------------- |
| GET    | `/v1/admin/users?search=&limit=&cursor=` | `Page<AdminUser>`; `search` matches email, roles included         |
| POST   | `/v1/admin/users/{id}/disable`           | `{ note }` → sets `disabledAt`, revokes sessions; `note` required |
| POST   | `/v1/admin/users/{id}/enable`            | `{ note }` → clears `disabledAt`; `note` required                 |

Disabled users cannot sign in. An admin cannot disable themselves.

### Exports

| Method | Path                                        | Body / response                                        |
| ------ | ------------------------------------------- | ------------------------------------------------------ |
| GET    | `/v1/admin/exports/applications?from=&to=`  | CSV `applications.csv` for a date range (`YYYY-MM-DD`) |
| GET    | `/v1/admin/exports/placements?from=&to=`    | CSV `placements.csv` for a date range                  |
| GET    | `/v1/admin/exports/admin-actions?from=&to=` | CSV `admin-actions.csv` for a date range               |

CSV is UTF-8 with a header row; cells starting with `=`, `+`, `-` or `@` are prefixed with a tab to
neutralise spreadsheet formula injection.

## Signed document links

| Method | Path                                 | Body / response                  |
| ------ | ------------------------------------ | -------------------------------- |
| GET    | `/v1/me/documents/{id}/url`          | `{ url, expiresAt }` (seeker CV) |
| GET    | `/v1/employer/me/documents/{id}/url` | `{ url, expiresAt }` (employer)  |
| GET    | `/v1/files/{token}`                  | streams the file inline          |

`url` points at `GET /v1/files/{token}`. The token is an HMAC-signed, 5-minute link over the
document id, owner id and expiry (`SESSION_SECRET`, or `FILE_SIGNING_SECRET` when set). Altered or
expired tokens return `404`. Files stream with their `Content-Type` and `Content-Disposition: inline`.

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
