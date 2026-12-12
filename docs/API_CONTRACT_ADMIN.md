# Admin API contract (B6)

Every endpoint below lives under `/v1/admin`, requires a signed-in user whose **active role is `ADMIN`**, and
derives the acting admin from the session (`req.auth.user.id`). Return `401 AUTH_REQUIRED` for a missing
session and `403 ROLE_NOT_ALLOWED` for any other active role. Admin accounts are only created by the seed or by
another admin; sign-up and adding a role never grant `ADMIN`.

## Common conventions

- Return JSON directly, without a `data` wrapper. `Page<T>` is
  `{ items: T[], pageInfo: { nextCursor: string | null, hasMore: boolean, total?: number } }`. List routes accept
  `limit` (default 20, max 100) and the opaque `cursor` from the previous page. Malformed cursors restart at page
  one.
- Errors use `{ code, message, requestId, details? }`, where `details` maps fields to string arrays. Use `422`
  for validation and `409` for state conflicts such as `INVALID_STATE_TRANSITION`.
- Every admin write honours `Idempotency-Key`: replaying a write with the same key replays the stored 2xx response
  and never repeats its effects; a reused key with a different body returns `409 IDEMPOTENCY_CONFLICT`; failures
  are never stored. Keys expire after 24 hours.
- Every admin action writes an `AdminAction` row (`admin`, `action`, `target type`, `target id`, `note`, `time`)
  in the same transaction as the change, and notifies the affected user (employer or seeker) in that transaction
  too. Email is sent after the transaction; a failed email is logged, never fatal.

## Employer verification

| Service | Method and path | Query or JSON body | JSON response |
| ------- | --------------- | ------------------ | ------------- |
| `listEmployersForVerification` | `GET /v1/admin/employers` | `status?`, `limit`, `cursor` | `Page<AdminEmployer>` |
| `getEmployerForVerification` | `GET /v1/admin/employers/{id}` | — | `AdminEmployerDetail` |
| `approveEmployer` | `POST /v1/admin/employers/{id}/verify` | `{ note? }` | `EmployerDecision` |
| `requestEmployerChanges` | `POST /v1/admin/employers/{id}/changes-requested` | `{ note, documentRejections? }` | `EmployerDecision` |
| `rejectEmployer` | `POST /v1/admin/employers/{id}/reject` | `{ note }` | `EmployerDecision` |
| `suspendEmployer` | `POST /v1/admin/employers/{id}/suspend` | `{ note }` | `SuspensionDecision` |
| `reinstateEmployer` | `POST /v1/admin/employers/{id}/reinstate` | `{ note }` | `SuspensionDecision` |

- `status` defaults to `PENDING`. Waiting employers sort by oldest submission first (`updatedAt` asc).
- The detail returns business details, contact, employer documents (each with a signed, short-lived viewable URL
  via `GET /v1/files/{token}`) and the decision history.
- Approve: `PENDING → VERIFIED`; marks all verification documents `ACCEPTED`. No note required.
- Request changes: `PENDING → CHANGES_REQUESTED`; `note` required. Optionally marks individual documents
  `REJECTED` with a `rejectionReason` each.
- Reject: `PENDING → REJECTED`; `note` required.
- A move that is not allowed (e.g. deciding a non-`PENDING` employer) returns `409 INVALID_STATE_TRANSITION`.
- Suspend: `VERIFIED → suspended`; `note` required. While suspended, the employer's live jobs disappear from
  public search and detail and they cannot submit new jobs. Suspension is tracked with `suspendedAt` and
  `suspensionNote`.
- Reinstate: `suspended → active`; `note` required. Unexpired live jobs return to public view.
- The employer sees the admin note exactly as `verificationNote` / `adminNote` on their profile.

## Job moderation

| Service | Method and path | Query or JSON body | JSON response |
| ------- | --------------- | ------------------ | ------------- |
| `listJobsForModeration` | `GET /v1/admin/jobs` | `limit`, `cursor` | `Page<ModeratedJob>` |
| `getJobForModeration` | `GET /v1/admin/jobs/{id}` | — | `ModeratedJobDetail` |
| `publishJob` | `POST /v1/admin/jobs/{id}/publish` | `{ note? }` | `JobDecision` |
| `requestJobChanges` | `POST /v1/admin/jobs/{id}/changes-requested` | `{ note }` | `JobDecision` |
| `rejectJob` | `POST /v1/admin/jobs/{id}/reject` | `{ note }` | `JobDecision` |
| `takeDownJob` | `POST /v1/admin/jobs/{id}/take-down` | `{ note }` | `JobDecision` |

- The queue lists `PENDING_REVIEW` jobs oldest first, with the employer's name and verification status.
- The detail returns every field the employer submitted, including accommodation.
- Approve: `PENDING_REVIEW → LIVE`, set `postedDate` to now. No note required.
- Request changes: `PENDING_REVIEW → CHANGES_REQUESTED`; `note` required, shown to the employer.
- Reject: `PENDING_REVIEW → CLOSED` (the closest terminal contract status); `note` required.
- Take down: `LIVE → CLOSED` with a `note`, for example after a report.
- A move that is not allowed returns `409 INVALID_STATE_TRANSITION`.

## Reports

| Service | Method and path | Query or JSON body | JSON response |
| ------- | --------------- | ------------------ | ------------- |
| `listReviewReports` | `GET /v1/admin/reports/reviews` | `status?`, `limit`, `cursor` | `Page<Report>` |
| `listListingReports` | `GET /v1/admin/reports/listings` | `status?`, `limit`, `cursor` | `Page<Report>` |
| `resolveReviewReport` | `POST /v1/admin/reports/reviews/{id}/resolve` | `{ action, note }` | `{ ok }` |
| `dismissReviewReport` | `POST /v1/admin/reports/reviews/{id}/dismiss` | `{ note }` | `{ ok }` |
| `resolveListingReport` | `POST /v1/admin/reports/listings/{id}/resolve` | `{ action, note }` | `{ ok }` |
| `dismissListingReport` | `POST /v1/admin/reports/listings/{id}/dismiss` | `{ note }` | `{ ok }` |

- `status` defaults to `OPEN`; newest first. Each report includes the reported item and how many times it was
  reported.
- Resolve a review report with `action` one of `hide`, `unhide` or `none`. Hiding a review sets it to `HIDDEN`,
  removing it from public lists and rating averages; unhidden restores it. `note` required.
- Resolve a listing report with `action` one of `take_down` or `none`. `take_down` closes the listing
  (`LIVE → CLOSED`). `note` required.
- Dismiss a report (sets `DISMISSED`) with a `note`, without touching the item.
- A report that is already resolved or dismissed returns `409 INVALID_STATE_TRANSITION`.

## Monitoring

| Service | Method and path | Query or JSON body | JSON response |
| ------- | --------------- | ------------------ | ------------- |
| `getDashboardCounts` | `GET /v1/admin/dashboard` | — | `DashboardCounts` |

- Employers by verification status, jobs by status, applications by status this week and in total, placements
  confirmed this month, open reports, and the oldest waiting item in each queue (verification, moderation,
  reports).

## Users

| Service | Method and path | Query or JSON body | JSON response |
| ------- | --------------- | ------------------ | ------------- |
| `listUsers` | `GET /v1/admin/users` | `search`, `limit`, `cursor` | `Page<AdminUser>` |
| `disableUser` | `POST /v1/admin/users/{id}/disable` | `{ note }` | `{ ok }` |
| `enableUser` | `POST /v1/admin/users/{id}/enable` | `{ note }` | `{ ok }` |

- `search` matches email (case-insensitive, substring). Cursor pagination, newest first. Each entry carries the
  user's roles, active role and disabled state.
- Disable: `note` required. Sets `disabledAt` and revokes all of the user's sessions so they cannot sign in.
  An admin cannot disable themselves.
- Enable: clears `disabledAt` so the account can sign in again.

## Exports

| Service | Method and path | Query or JSON body | Response |
| ------- | --------------- | ------------------ | -------- |
| `exportApplications` | `GET /v1/admin/exports/applications` | `from`, `to` | CSV `applications.csv` |
| `exportPlacements` | `GET /v1/admin/exports/placements` | `from`, `to` | CSV `placements.csv` |
| `exportAdminActions` | `GET /v1/admin/exports/admin-actions` | `from`, `to` | CSV `admin-actions.csv` |

- `from` and `to` are `YYYY-MM-DD` dates; `to` is inclusive. Omit either for an unbounded range.
- UTF-8 with a header row. Cells that start with `=`, `+`, `-` or `@` are prefixed with a tab to neutralise
  spreadsheet formula injection.

## State rules

| Move | From | To | Condition | Error |
| ---- | ---- | -- | --------- | ----- |
| Verify employer | `PENDING` | `VERIFIED` | employer must be pending | `409 INVALID_STATE_TRANSITION` |
| Request employer changes | `PENDING` | `CHANGES_REQUESTED` | `note` required | `409 INVALID_STATE_TRANSITION` |
| Reject employer | `PENDING` | `REJECTED` | `note` required | `409 INVALID_STATE_TRANSITION` |
| Suspend employer | `VERIFIED`, not suspended | suspended | `note` required | `409 INVALID_STATE_TRANSITION` |
| Reinstate employer | suspended | active | `note` required | `409 INVALID_STATE_TRANSITION` |
| Publish job | `PENDING_REVIEW` | `LIVE` | set `postedDate` | `409 INVALID_STATE_TRANSITION` |
| Request job changes | `PENDING_REVIEW` | `CHANGES_REQUESTED` | `note` required | `409 INVALID_STATE_TRANSITION` |
| Reject job | `PENDING_REVIEW` | `CLOSED` | `note` required | `409 INVALID_STATE_TRANSITION` |
| Take down job | `LIVE` | `CLOSED` | `note` required | `409 INVALID_STATE_TRANSITION` |
| Resolve review report | `OPEN` | `RESOLVED` | hide/unhide/none | `409 INVALID_STATE_TRANSITION` |
| Dismiss review report | `OPEN` | `DISMISSED` | — | `409 INVALID_STATE_TRANSITION` |
| Resolve listing report | `OPEN` | `RESOLVED` | take_down/none | `409 INVALID_STATE_TRANSITION` |
| Dismiss listing report | `OPEN` | `DISMISSED` | — | `409 INVALID_STATE_TRANSITION` |
| Disable user | active | disabled | not self, `note` | `409 INVALID_STATE_TRANSITION` |
| Enable user | disabled | active | — | `409 INVALID_STATE_TRANSITION` |

## Development-only simulation

The previous dev-only endpoints `POST /v1/dev/employers/{id}/verification` and
`POST /v1/dev/vacancies/{id}/moderation` remain mounted outside production, but now delegate to the same admin
services so there is one implementation of each decision. They do not write audit rows (no session) and do not
send emails.
