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
| 400    | `VALIDATION_ERROR`    | Zod validation, including admin self-registration.   |
| 400    | `INVALID_TOKEN`       | Verification/reset link was already used or unknown. |
| 400    | `INVALID_PASSWORD`    | Change-password current password is wrong.           |
| 401    | `UNAUTHENTICATED`     | No valid session for a signed-in route.              |
| 401    | `INVALID_CREDENTIALS` | Wrong email or password.                             |
| 403    | `FORBIDDEN`           | Missing role, untrusted origin or bad CSRF token.    |
| 409    | `EMAIL_TAKEN`         | Email already has an account.                        |
| 410    | `TOKEN_EXPIRED`       | Verification (24h) or reset (1h) link expired.       |
| 429    | `RATE_LIMITED`        | More than 10 attempts per minute.                    |

Rate limits apply per IP (plus email for sign-in) to sign-in, registration, resend and reset
requests. Reset and password changes revoke existing sessions.

## Local email

Verification and reset emails are written to `backend/.mail/` in development, with tokens redacted
from logs. Set `SMTP_URL` and `MAIL_FROM` to enable real delivery later. Links point at
`${FRONTEND_ORIGIN}/verify-email?token=…` and `${FRONTEND_ORIGIN}/reset-password?token=…`.
