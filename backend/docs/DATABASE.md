# Database design (B1)

PostgreSQL via Prisma 7. The schema is `prisma/schema.prisma`; the initial migration lives in
`prisma/migrations/`. Every table has `createdAt` and `updatedAt`. Ids default to `cuid()`; the
seed supplies readable ids (`usr-seeker`, `emp-lagos-works`, `vac-1`, `app-1`) so the demo stays
recognisable. Foreign keys and common filter/sort columns are indexed.

## Tables

| Table                    | Purpose                                                                                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `User`                   | Account, email, password hash, verified time, active role, disabled time.                                                                                                                      |
| `UserRole`               | One row per granted role (`SEEKER`, `EMPLOYER`, `ADMIN`); unique per user + role.                                                                                                              |
| `Session`                | Cookie session: token hash, active role, expiry, last seen, optional revoke.                                                                                                                   |
| `EmailToken`             | Verification and password-reset token hashes with expiry and used time.                                                                                                                        |
| `SeekerProfile`          | Name, phone, location, accommodation needs, distance, availability, categories and `version`                                                                                                   |
|                          | for optimistic concurrency on profile updates.                                                                                                                                                 |
| `Employer`               | Company profile, verification status, cached rating and review count; `suspendedAt` and `suspensionNote` track suspension, and `Document.rejectionReason` stores a per-document reject reason. |
| `Document`               | CV/certificate metadata owned by a user, with upload status; `rejectionReason` holds the admin's reason when an employer document is rejected.                                                 |
| `Category`               | Job category (`Technology`, `Operations`, …); unique slug.                                                                                                                                     |
| `Skill`                  | Skill catalogue shared by jobs and seeker profiles; unique slug.                                                                                                                               |
| `Job`                    | Vacancy: employer, category, type, location, salary terms, dates, workflow status.                                                                                                             |
| `JobAccommodation`       | Optional one-to-one accommodation terms for a job.                                                                                                                                             |
| `JobSkill`               | Job ↔ skill join table.                                                                                                                                                                        |
| `SeekerSkill`            | Seeker profile ↔ skill join table.                                                                                                                                                             |
| `Application`            | Seeker application to a job with current status and optional CV; unique per job + seeker.                                                                                                      |
| `ApplicationStatusEvent` | Immutable status history entry (`fromStatus`, `toStatus`, actor, note).                                                                                                                        |
| `Interview`              | Optional one-to-one interview schedule, mode, notes and status.                                                                                                                                |
| `Offer`                  | Optional one-to-one offer with role, salary terms, start date and response.                                                                                                                    |
| `Placement`              | One-to-one confirmed placement created from an accepted offer.                                                                                                                                 |
| `Review`                 | Placement review by a seeker or employer; unique per placement + author side.                                                                                                                  |
| `ReviewReport`           | Report against a review with reporter, reason and resolution.                                                                                                                                  |
| `ListingReport`          | Report against a job listing with reporter, reason and resolution.                                                                                                                             |
| `SavedJob`               | Seeker-saved job; unique per seeker + job.                                                                                                                                                     |
| `Notification`           | In-app notification for a user with optional href and read time.                                                                                                                               |
| `NotificationPreference` | Per-user event toggle with server-owned `locked` flag; unique per user + event.                                                                                                                |
| `AdminAction`            | Audit entry for an admin action against a target.                                                                                                                                              |
| `IdempotencyKey`         | Stored 2xx responses per `Idempotency-Key` + user, body hash and 24h expiry.                                                                                                                   |

## Enums and API values

The database uses canonical enum identifiers; the HTTP layer maps them to the frontend display
values described in `docs/API_CONTRACT.md`.

| Database                                         | API / frontend value                                 |
| ------------------------------------------------ | ---------------------------------------------------- |
| `JobType.FULL_TIME` …                            | `Full-time`, `Part-time`, `Contract`, `Internship`   |
| `JobStatus.LIVE`                                 | `OPEN` (also `DRAFT` → `DRAFT`, `CLOSED` → `CLOSED`) |
| `JobStatus.IN_REVIEW`, `CHANGES_REQUESTED`       | Moderation states with no public vacancy status      |
| `ApplicationStatus.*`                            | Same uppercase values                                |
| `ReviewStatus.*`                                 | Same uppercase values                                |
| `ReviewAuthorSide.*`                             | Same uppercase values                                |
| `AccommodationSharing.SHARED`, `PRIVATE`         | `shared`, `private`                                  |
| `AccommodationCost.FREE`, `DEDUCTED`             | `free`, `deducted`                                   |
| `AccommodationDistance.ON_SITE`, `WALKING`, `KM` | `on_site`, `walking`, `km`                           |

`SeekerProfile.accommodationSharing` and `maxDistanceKind` stay strings because they hold the
profile-specific `shared_ok | private_only | either` and `on_site | walking | km` values.

## B3 additions

- `EmployerVerificationStatus` is `NOT_SUBMITTED | PENDING | CHANGES_REQUESTED | VERIFIED |
REJECTED`; `DocumentType` adds `CAC_CERTIFICATE` and `ID`, and `DocumentStatus` adds `UPLOADED`,
  `ACCEPTED` and `REJECTED` for verification evidence.
- Document kinds are split by owner: seekers own `CV` and `CERTIFICATE`; employers own
  `CAC_CERTIFICATE`, `ID` and `OTHER`. Uploads reject a kind owned by the other side with `422`.
- `Job.draftInput` is a nullable JSON column holding partial create/edit answers until submission.
  It is cleared when a vacancy moves to `IN_REVIEW`. `Job.moderationNote` carries a change request.
- `Category` and `Skill` keep unique slugs; drafts create missing categories/skills so partial
  saves never fail on taxonomy.
- Migration `20261210100000_employer_verification_status` adds the verification enum values and
  columns, `20261210110000_idempotency_key` adds the idempotency table, and
  `20261210120000_job_draft_input` adds `Job.draftInput`.

## B6 additions

- `Employer` gains `suspendedAt DateTime?` and `suspensionNote String?` for suspending/reinstating verified
  employers; migration `20261212095445_admin_suspension_and_document_rejection`.
- `Document` gains `rejectionReason String?` so an admin can record why an employer verification document was
  rejected; same migration.
- `AdminAction` (`adminUserId`, `action`, `targetType`, `targetId`, `note`, `createdAt`) records every admin
  write in the same transaction as the change.
- `Review` status gains `HIDDEN` so a hidden review is removed from public lists and rating averages without
  deleting the row.
- `ReportStatus` is `OPEN | RESOLVED | DISMISSED` for `ReviewReport` and `ListingReport`.

## Seed data

`npm run db:seed` clears the domain tables in foreign-key order and reloads fixtures from
`prisma/seed-data/`. The fixtures mirror the frontend mocks: 5 employers, 14 jobs, 9 applications
with status history, 2 interviews, 3 offers, 2 placements, 4 reviews (seeker and employer sides), 2 demo saved
jobs, 2 notifications and 6 notification preferences. All demo accounts share the frontend demo password.
