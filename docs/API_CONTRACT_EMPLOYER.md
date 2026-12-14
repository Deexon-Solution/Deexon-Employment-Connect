# Employer API contract (E0)

Proposal for the backend team. The frontend still uses demo data by default. Set
`NEXT_PUBLIC_USE_MOCKS=false` and `NEXT_PUBLIC_API_URL` to select the HTTP adapters under
`frontend/src/services/employer/`. See [the shared contract](API_CONTRACT.md) for common conventions.

## Authentication and responses

- Every endpoint below requires an authenticated session with the active employer role. Derive the
  employer from the session's user, not from an employer or user ID supplied by the client.
- Scope all resources to that employer, including nested applications, documents and placements.
  Return `401` for a missing session, `403` for the wrong role, and `404` for a missing or unowned
  resource. `GET /v1/employer/me` returns JSON `null` for an authorized user without a profile.
- The browser sends the session cookie with `credentials: "include"`. `apiRequest` also sends
  `X-Request-Id` and an `Idempotency-Key` on writes. Replaying a write with the same key must not
  repeat its effects. Do not put sensitive documents or hiring records in public caches.
- Return JSON directly, without a `data` wrapper. `Page<T>` is
  `{ items: T[], pageInfo: { nextCursor: string | null, hasMore: boolean, total?: number } }`.
  List routes accept `limit` and `cursor`; E0 adapters request and unwrap the first 100 rows.
- Errors use `{ code, message, requestId, details? }`, where `details` maps fields to string arrays.
  Use `422` for validation and `409` for conflicts such as a disallowed transition or duplicate review.
  Return plain-English messages for forms. All payload field names and enum values match
  `frontend/src/types/employer.ts` and `frontend/src/schemas/employer.ts`.

## Profile and verification

| Service                  | Method and path                            | JSON body               | JSON response               |
| ------------------------ | ------------------------------------------ | ----------------------- | --------------------------- |
| `getMyEmployer`          | `GET /v1/employer/me`                      | —                       | `EmployerProfile` or `null` |
| `updateEmployerProfile`  | `PUT /v1/employer/me`                      | `BusinessSetupInput`    | `EmployerProfile`           |
| `addEmployerDocument`    | `POST /v1/employer/me/documents`           | `EmployerDocumentInput` | `EmployerDocument`          |
| `removeEmployerDocument` | `DELETE /v1/employer/me/documents/{id}`    | —                       | `EmployerProfile`           |
| `submitVerification`     | `POST /v1/employer/me/verification/submit` | —                       | `EmployerProfile`           |

- The profile write creates the profile if absent. Validate business and contact details, including
  the existing Nigerian phone format (`+234` or `0` followed by ten mobile digits). Preserve
  server-owned document metadata, ratings and verification fields. Changing a verified business
  name puts it back into `PENDING` for a check.
- `EmployerDocumentInput` contains `{ name, kind, size }`, with `size` in bytes (up to 5 MB).
  The mock represents metadata only; production must verify the uploaded file and keep it private.
- Verification can be submitted from `NOT_SUBMITTED` or `CHANGES_REQUESTED` with valid details
  and at least one non-rejected document. Submission moves it to `PENDING`; only admin can
  decide the result. Keep `verificationNote` available to the business when changes are requested.

## Vacancies

| Service            | Method and path                              | Query or JSON body                  | JSON response           |
| ------------------ | -------------------------------------------- | ----------------------------------- | ----------------------- |
| `listMyVacancies`  | `GET /v1/employer/vacancies`                 | Optional `status: ModerationStatus` | `Page<EmployerVacancy>` |
| `getMyVacancy`     | `GET /v1/employer/vacancies/{id}`            | —                                   | `EmployerVacancy`       |
| `createVacancy`    | `POST /v1/employer/vacancies`                | `VacancyDraftInput`                 | `EmployerVacancy`       |
| `updateVacancy`    | `PATCH /v1/employer/vacancies/{id}`          | `VacancyDraftInput`                 | `EmployerVacancy`       |
| `submitVacancy`    | `POST /v1/employer/vacancies/{id}/submit`    | —                                   | `EmployerVacancy`       |
| `closeVacancy`     | `POST /v1/employer/vacancies/{id}/close`     | —                                   | `EmployerVacancy`       |
| `duplicateVacancy` | `POST /v1/employer/vacancies/{id}/duplicate` | —                                   | `EmployerVacancy`       |

- Read lists most recently updated first. Compute `applicantCounts` from current application status
  using the same `stageForStatus` mapping as the frontend.
- Drafts can be incomplete and saved before verification. Creation and duplication start at `DRAFT`;
  duplicating copies the form inputs, never applicants or moderation state. Only `DRAFT` and
  `CHANGES_REQUESTED` can be edited. `PATCH` merges supplied fields, including nested accommodation
  fields. `draftInput` preserves incomplete answers for editing; placeholders in the `Vacancy`
  summary do not count as answers.
- A verified employer can submit only `DRAFT` or `CHANGES_REQUESTED` jobs. Validate the saved job
  before setting `PENDING_REVIEW`: title, category, description, location, type, salary terms, a
  valid closing date, at least one nonblank requirement and an accommodation answer are required.
  With accommodation, require sharing, cost, distance and all three inclusion booleans. Deducted
  cost requires a positive monthly amount in naira; distance in km requires a positive number.
  An explicit **no** is valid without room details. Remove values from no-longer-applicable fields.
- Keep `ModerationStatus` separate from seeker `Vacancy.status`. Never expose unpublished jobs in
  public or seeker listings. Admin approval publishes `LIVE` as `OPEN` with the same ID. Closing a
  `LIVE` listing sets it to `CLOSED` and disallows new applications without breaking existing links.
- Closing dates may be calendar dates (`YYYY-MM-DD`, inclusive in Nigeria) or ISO timestamps.
  Return ISO timestamps for `postedDate` and `updatedAt`.

## Applicants, interviews, offers and placements

| Service                      | Method and path                                          | Query or JSON body                           | JSON response             |
| ---------------------------- | -------------------------------------------------------- | -------------------------------------------- | ------------------------- |
| `listApplicants`             | `GET /v1/employer/applications`                          | Optional `vacancyId`, `stage: PipelineStage` | `Page<Applicant>`         |
| `getApplicant`               | `GET /v1/employer/applications/{id}`                     | —                                            | `Applicant`               |
| `moveApplication`            | `PATCH /v1/employer/applications/{id}/status`            | `{ to: ApplicationStatus, note?: string }`   | `Applicant`               |
| `scheduleInterview`          | `PUT /v1/employer/applications/{id}/interview`           | `Interview`                                  | `EmployerInterview`       |
| `markInterviewCompleted`     | `POST /v1/employer/applications/{id}/interview/complete` | —                                            | `EmployerInterview`       |
| `makeOffer`                  | `POST /v1/employer/applications/{id}/offer`              | `OfferInput`                                 | `EmployerOffer`           |
| `confirmPlacementAsEmployer` | `POST /v1/employer/applications/{id}/placement/confirm`  | —                                            | `EmployerPlacement`       |
| `listInterviews`             | `GET /v1/employer/interviews`                            | —                                            | `Page<EmployerInterview>` |
| `listOffers`                 | `GET /v1/employer/offers`                                | —                                            | `Page<EmployerOffer>`     |
| `listPlacements`             | `GET /v1/employer/placements`                            | —                                            | `Page<EmployerPlacement>` |

- Applicant responses embed the application and only the seeker fields listed by `Applicant`.
  `EmployerInterview` and `EmployerOffer` include the corresponding details in `application`.
  Keep past interviews and accepted or declined offers in their lists. Never allow someone to
  apply to their own employer profile, even when signed in as a seeker.
- Enforce the canonical `canTransition` rules on the server. The generic move endpoint handles
  `UNDER_REVIEW`, `SHORTLISTED` and `REJECTED`; use the specific endpoints for interviews, offers
  and confirmations. Withdrawal and accepting or declining an offer are seeker actions.
- Append employer actions to status history and notify the affected seeker. `note` on a move is
  private to the employer; omit it from seeker history and notifications. Reschedule an existing
  `INTERVIEW_SCHEDULED` interview without changing its stage; still record and notify the change.
- Interview `date` and offer `startDate` are `YYYY-MM-DD` in `Africa/Lagos`, not in the past when
  entering them. Interview `time` is `HH:mm` in the same zone. Offer terms are recorded, not paid
  through DX Connect.
- On acceptance, create a placement pending both parties. Return
  `confirmations: { employer: boolean, seeker: boolean }` alongside the applicant data in
  `EmployerPlacement`. The shared `application.placement.confirmed` becomes true only when both
  sides confirmed, with `confirmedAt` set on the second confirmation. Confirmations are independent
  and idempotent; synchronize with the seeker placement confirmation endpoint.

## Worker reviews and dashboard

| Service                    | Method and path                                  | JSON body           | JSON response             |
| -------------------------- | ------------------------------------------------ | ------------------- | ------------------------- |
| `listReviewablePlacements` | `GET /v1/employer/reviews/reviewable-placements` | —                   | `Page<EmployerPlacement>` |
| `createWorkerReview`       | `POST /v1/employer/reviews`                      | `WorkerReviewInput` | `WorkerReview`            |
| `listMyWorkerReviews`      | `GET /v1/employer/reviews`                       | —                   | `Page<WorkerReview>`      |
| `getEmployerDashboard`     | `GET /v1/employer/dashboard`                     | —                   | `EmployerDashboard`       |

- Only the employer for a placement can review the worker. Require both confirmations and one
  review per placement; enforce the uniqueness in storage. Validate an integer rating from 1 to 5,
  a comment and a description of the worker's skills or performance. Derive the worker ID from the
  placement. These reviews do not change business ratings, which come from seeker reviews.
- Compute dashboard counts over the employer's full dataset, not a paged subset. New applicants
  are `SUBMITTED`, offers waiting are `OFFER`, and placements to confirm are those still missing
  the employer's confirmation. The interview week is Monday–Sunday in `Africa/Lagos`.
- Admin simulation functions are development-only mock helpers. They have no HTTP endpoints.

## Company and notification settings

| Service                         | Method and path                                | JSON body                      | JSON response                      |
| ------------------------------- | ---------------------------------------------- | ------------------------------ | ---------------------------------- |
| `getNotificationPreferences`    | `GET /v1/employer/me/notification-preferences` | —                              | `EmployerNotificationPreference[]` |
| `updateNotificationPreferences` | `PUT /v1/employer/me/notification-preferences` | `EmployerNotificationChoice[]` | `EmployerNotificationPreference[]` |

- The company page reuses `GET /v1/employer/me`, so business details, verification documents
  and the public profile link come from the existing profile response.
- Supported events are `NEW_APPLICANT`, `OFFER_ANSWERED`, `INTERVIEW_REMINDER` and
  `PLACEMENT_CONFIRMED`. Every employer starts with all four enabled.
- `EmployerNotificationChoice` is `{ event, enabled }`. Return the full saved list on both reads
  and writes so labels and explanations stay server-authored. Reject unknown events and require
  one choice per event; treat a repeated save as idempotent.
- Store preferences per employer. Saving one employer's choices must not change another's, and
  changes apply to notifications sent after the save.

## Open questions for the backend team

1. How will profile creation refresh the auth session to include `employerProfileId` and clear
   `pendingBusinessName`, including for an account that just added the employer role?
2. Will verification documents and applicant CVs use multipart uploads or signed upload/download
   URLs? Confirm MIME validation, retention rules and per-document access controls.
3. What happens to already-live jobs during re-verification or when the closing date passes?
   Which admin decisions and worker review reports will have endpoints or status updates?
4. What are the production pagination limits and notification guarantees? Can status updates and
   alerts be committed together, with delivery retried without sending duplicate alerts?
