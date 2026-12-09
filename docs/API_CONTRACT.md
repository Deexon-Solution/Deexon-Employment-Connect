# API Contract and Mock-to-HTTP Migration

Status: proposal only. No backend exists in this repository yet. This document is the contract to implement before changing `frontend/src`.

## 0. Scope and assumptions

- All paths in the service inventory are relative to `frontend/src/`.
- The browser talks only to `NEXT_PUBLIC_API_URL + /v1/...`.
- Auth is Cookie-based: `HttpOnly`, `Secure`, `SameSite=Lax` session cookie; `credentials: "include"` is already set in `lib/api.ts`.
- The current UI enums and field names are preserved during the first integration. If the backend wants canonical names such as `FULL_TIME`, it must add an adapter on one side; do not do a second rename in the UI.
- Every list endpoint uses cursor pagination. The current UI loads all rows and slices locally; it will temporarily unwrap `items` until `useInfiniteQuery` is introduced.
- All mutations that create or change state send `Idempotency-Key: <uuid>` and are safe to retry.
- `GET` endpoints are cacheable by TanStack Query; `apiRequest` must not cache.

## 1. Exported service functions

### 1.1 Auth and shared helpers

| Export                 | Exact signature                                                           | Called from                                                                                                                                                                                                                                                                                                                                                          | Query key / cache behavior                 |
| ---------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `AuthProvider`         | `AuthProvider({ children }: { children: React.ReactNode })`               | `app/providers.tsx`                                                                                                                                                                                                                                                                                                                                                  | None; owns auth state and session restore. |
| `useAuth`              | `useAuth(): AuthContextValue`                                             | `app/providers.tsx`, `app/vacancies/page.tsx`, `app/seeker/SeekerShell.tsx`, `app/seeker/layout.tsx`, `app/seeker/dashboard/page.tsx`, `app/seeker/profile/page.tsx`, `app/seeker/jobs/page.tsx`, `app/(auth)/sign-in/page.tsx`, `app/(auth)/sign-up/page.tsx`, `app/(auth)/verify-email/page.tsx`, `components/vacancies.tsx`, `components/layout/account-menu.tsx` | None; React context only.                  |
| `requestPasswordReset` | `requestPasswordReset(email: string): Promise<{ ok: true }>`              | `app/(auth)/reset-password/page.tsx`                                                                                                                                                                                                                                                                                                                                 | None; `useMutation`.                       |
| `resetPassword`        | `resetPassword(token: string, newPassword: string): Promise<TokenResult>` | `app/(auth)/reset-password/page.tsx`                                                                                                                                                                                                                                                                                                                                 | None; `useMutation`.                       |
| `verifyEmail`          | `verifyEmail(token: string): Promise<TokenResult>`                        | `app/(auth)/verify-email/page.tsx`                                                                                                                                                                                                                                                                                                                                   | None; `useMutation`.                       |
| `resendVerification`   | `resendVerification(): Promise<{ ok: true }>`                             | `app/(auth)/verify-email/page.tsx`                                                                                                                                                                                                                                                                                                                                   | None; `useMutation`.                       |
| `wait`                 | `wait<T>(value: T): Promise<T>`                                           | `services/seeker/vacancies.ts`, `applications.ts`, `notifications.ts`, `profile.ts`, `reviews.ts`                                                                                                                                                                                                                                                                    | None; mock-only latency helper.            |
| `isClosed`             | `isClosed(vacancy: Vacancy): boolean`                                     | `services/seeker/vacancies.ts`, `applications.ts`                                                                                                                                                                                                                                                                                                                    | None.                                      |
| `ownedEmployerId`      | `ownedEmployerId(seekerId?: string): string \| undefined`                 | `services/seeker/vacancies.ts`                                                                                                                                                                                                                                                                                                                                       | None.                                      |
| `profileFor`           | `profileFor(seekerId?: string): SeekerProfile \| undefined`               | `services/seeker/vacancies.ts`, `applications.ts`                                                                                                                                                                                                                                                                                                                    | None.                                      |
| `isOwnVacancy`         | `isOwnVacancy(vacancy: Vacancy, seekerId?: string): boolean`              | `services/seeker/applications.ts`                                                                                                                                                                                                                                                                                                                                    | None.                                      |
| `matchesFilters`       | `matchesFilters(vacancy: Vacancy, filters: VacancyFilters): boolean`      | `services/seeker/vacancies.ts`                                                                                                                                                                                                                                                                                                                                       | None.                                      |

`AuthContextValue` public methods are not module exports, but they are part of the swap surface:

| Context member      | Exact signature                                                                                                           | Called from                                                          | Query key                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------- |
| `signIn`            | `(email: string, password: string) => Promise<boolean>`                                                                   | `app/(auth)/sign-in/page.tsx`                                        | None.                                                     |
| `signOut`           | `() => void`                                                                                                              | `app/seeker/SeekerShell.tsx`, `components/layout/account-menu.tsx`   | None; must eventually clear the QueryClient.              |
| `setActiveRole`     | `(role: ActiveRole) => void`                                                                                              | `components/layout/account-menu.tsx`                                 | None; active role affects match/own-vacancy data.         |
| `markEmailVerified` | `() => void`                                                                                                              | `app/(auth)/verify-email/page.tsx`                                   | None; must refresh the server user, not only local state. |
| `registerSeeker`    | `(input: { fullName: string; email: string; phone: string; password: string }) => Promise<boolean>`                       | `app/(auth)/sign-up/page.tsx`                                        | None.                                                     |
| `registerEmployer`  | `(input: { fullName: string; email: string; phone: string; password: string; businessName: string }) => Promise<boolean>` | `app/(auth)/sign-up/page.tsx`                                        | None.                                                     |
| `addRole`           | `(role: "seeker" \| "employer") => Promise<void>`                                                                         | `app/seeker/settings/page.tsx`, `components/layout/account-menu.tsx` | None; refresh session after the role change.              |

Other auth exports: `TokenResult = { ok: true } | { ok: false; reason: "expired" }` (type).

Other shared exports: `saved: Set<string>` (seeded with `vac-1`, `vac-5`) and `store` (profile, applications, notifications, preferences). Both are mock-only mutable state and must not survive the HTTP swap. `services/seeker/index.ts` only re-exports the modules above; it adds no functions.

### 1.2 Vacancies

| Export               | Exact signature                                                                                                                                        | Called from                                                                                                                                     | Query key / cache behavior                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `listVacancies`      | `listVacancies(filters: VacancyFilters = {}, viewerId?: string): Promise<Vacancy[]>`                                                                   | `app/vacancies/page.tsx`, `app/seeker/jobs/page.tsx`                                                                                            | `["public-vacancies", filters, user?.id]`; `["seeker-jobs", tab, filters, showAll, user?.id]`.         |
| `getVacancy`         | `getVacancy(slugOrId: string): Promise<Vacancy \| undefined>`                                                                                          | `app/vacancies/[slug]/page.tsx`, `app/seeker/jobs/[slug]/page.tsx`, `app/seeker/applications/page.tsx`, `app/seeker/applications/[id]/page.tsx` | None; `useEffect` + local state.                                                                       |
| `getMatches`         | `getMatches(showAll = false, viewerId?: string, filters: VacancyFilters = {}): Promise<Array<{ vacancy: Vacancy; score: number; reasons: string[] }>>` | `app/seeker/jobs/page.tsx`                                                                                                                      | `["seeker-jobs", tab, filters, showAll, user?.id]`.                                                    |
| `saveVacancy`        | `saveVacancy(id: string): Promise<boolean>`                                                                                                            | `components/vacancies.tsx` (`VacancyCard`, `VacancyDetail`)                                                                                     | No own key; callers invalidate `["seeker-jobs"]` and `["saved-vacancies"]`.                            |
| `listSavedVacancies` | `listSavedVacancies(filters: VacancyFilters = {}): Promise<Vacancy[]>`                                                                                 | `app/seeker/dashboard/page.tsx`, `app/seeker/jobs/page.tsx` (saved tab), `app/seeker/saved/page.tsx`                                            | `["saved-vacancies"]` on the saved page; `["seeker-jobs", ...]` on the jobs page; no key on dashboard. |
| `getEmployer`        | `getEmployer(id: string): Employer \| undefined`                                                                                                       | `components/vacancies.tsx` (`VacancyCard`, `VacancyDetail`)                                                                                     | None; synchronous render-time lookup.                                                                  |
| `getSavedIds`        | `getSavedIds(): Set<string>`                                                                                                                           | `components/vacancies.tsx` (`VacancyCard`)                                                                                                      | None; synchronous render-time lookup.                                                                  |

### 1.3 Applications and offers

| Export                      | Exact signature                                                                   | Called from                                                                                       | Query key / cache behavior                        |
| --------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `apply`                     | `apply(vacancyId: string, seekerId = store.profile.userId): Promise<Application>` | `components/vacancies.tsx` (`VacancyDetail`)                                                      | None; no invalidation after success today.        |
| `withdraw`                  | `withdraw(applicationId: string): Promise<Application>`                           | `app/seeker/applications/[id]/page.tsx`                                                           | None; page uses local state and reloads manually. |
| `listApplications`          | `listApplications(): Promise<Application[]>`                                      | `app/seeker/dashboard/page.tsx`, `app/seeker/applications/page.tsx`, `app/seeker/offers/page.tsx` | None; each page uses `useEffect` + `useState`.    |
| `getApplication`            | `getApplication(id: string): Promise<Application \| undefined>`                   | `app/seeker/applications/[id]/page.tsx`                                                           | None; `useEffect` + local state.                  |
| `acceptOffer`               | `acceptOffer(id: string): Promise<Application>`                                   | `app/seeker/offers/page.tsx`                                                                      | None; page calls `load()` after mutation.         |
| `declineOffer`              | `declineOffer(id: string): Promise<Application>`                                  | `app/seeker/offers/page.tsx`                                                                      | None; page calls `load()` after mutation.         |
| `confirmPlacement`          | `confirmPlacement(id: string): Promise<Application>`                              | No current caller                                                                                 | None.                                             |
| `getApplicationStatusLabel` | `getApplicationStatusLabel(status: ApplicationStatus): string`                    | No current caller                                                                                 | None; pure formatter.                             |

### 1.4 Profile and skills

| Export                   | Exact signature                                                                                                                                   | Called from                                                                           | Query key / cache behavior               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------- |
| `getProfileCompleteness` | `getProfileCompleteness(input: SeekerProfile = store.profile): { percent: number; missing: Array<{ key: string; label: string; href: string }> }` | `app/seeker/dashboard/page.tsx` (no arg), `app/seeker/profile/page.tsx` (profile arg) | None; synchronous, client-derived.       |
| `getProfile`             | `getProfile(): Promise<SeekerProfile>`                                                                                                            | `app/seeker/profile/page.tsx`                                                         | None; `useEffect` + local state.         |
| `updateProfile`          | `updateProfile(input: Partial<SeekerProfile>): Promise<SeekerProfile>`                                                                            | `app/seeker/profile/page.tsx`                                                         | None; autosaves on change/blur.          |
| `searchSkills`           | `searchSkills(query: string): Promise<string[]>`                                                                                                  | `app/seeker/profile/page.tsx`                                                         | None; direct call from an input handler. |
| `listSkills`             | `listSkills(): Promise<string[]>`                                                                                                                 | `components/job-filters.tsx`                                                          | `["skills"]`, `staleTime: Infinity`.     |

### 1.5 Notifications and preferences

| Export                          | Exact signature                                                                                     | Called from                                  | Query key / cache behavior                                  |
| ------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------- |
| `reportListing`                 | `reportListing(id: string, reason: string): Promise<boolean>`                                       | `components/vacancies.tsx` (`VacancyDetail`) | None.                                                       |
| `listNotifications`             | `listNotifications(): Promise<Notification[]>`                                                      | `app/seeker/notifications/page.tsx`          | None; `useEffect` + local state.                            |
| `getUnreadCount`                | `getUnreadCount(): Promise<number>`                                                                 | `app/seeker/SeekerShell.tsx`                 | `["unread-count"]`.                                         |
| `markRead`                      | `markRead(id: string): Promise<Notification \| undefined>`                                          | `app/seeker/notifications/page.tsx`          | None directly; caller invalidates `["unread-count"]`.       |
| `getNotificationPreferences`    | `getNotificationPreferences(): Promise<NotificationPreference[]>`                                   | `app/seeker/settings/notifications/page.tsx` | None; `useEffect` + local state.                            |
| `updateNotificationPreferences` | `updateNotificationPreferences(input: NotificationPreference[]): Promise<NotificationPreference[]>` | `app/seeker/settings/notifications/page.tsx` | None; optimistic local state, then overwrite from response. |

### 1.6 Reviews

| Export                     | Exact signature                                                                                                      | Called from                   | Query key / cache behavior                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------- |
| `createReview`             | `createReview(input: { placementId: string; employerId: string; rating: number; comment: string }): Promise<Review>` | `app/seeker/reviews/page.tsx` | No own key; caller invalidates `["reviewable-placements"]` and `["my-reviews"]`. |
| `listReviewablePlacements` | `listReviewablePlacements(): Promise<ReviewablePlacement[]>`                                                         | `app/seeker/reviews/page.tsx` | `["reviewable-placements"]`.                                                     |
| `listMyReviews`            | `listMyReviews(): Promise<Review[]>`                                                                                 | `app/seeker/reviews/page.tsx` | `["my-reviews"]`.                                                                |
| `listEmployerReviews`      | `listEmployerReviews(employerId: string): Promise<Review[]>`                                                         | `app/employers/[id]/page.tsx` | `["employer-reviews", employerId]`; mock reads existing review mocks, `VISIBLE` only, newest first. |

Other review export: `ReviewablePlacement = { id: string; employerId: string; employerName: string; vacancyTitle: string; confirmedAt?: string }` (type).

### 1.8 Contact

| Export                | Exact signature                                                                         | Called from                   | Query key / cache behavior |
| --------------------- | --------------------------------------------------------------------------------------- | ----------------------------- | -------------------------- |
| `sendContactMessage`  | `sendContactMessage(input: { name: string; email: string; topic: string; message: string }): Promise<{ ok: boolean }>` | `app/contact/contact-form.tsx` | None; mock only.           |

HTTP: `POST /v1/contact` with a JSON body `{ name, email, topic, message }`, response `{ ok: true }`.

### 1.7 Query-key inventory

| Key                                                | Owner                            | Notes                                                              |
| -------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------ |
| `["public-vacancies", filters, user?.id]`          | `app/vacancies/page.tsx:35-38`   | Public list; viewer id is in the key even for guests.              |
| `["seeker-jobs", tab, filters, showAll, user?.id]` | `app/seeker/jobs/page.tsx:44-54` | One key covers matches, all, and saved tabs; shape differs by tab. |
| `["saved-vacancies"]`                              | `app/seeker/saved/page.tsx:9`    | No filters or user id.                                             |
| `["unread-count"]`                                 | `app/seeker/SeekerShell.tsx:13`  | Invalidated by `markRead`.                                         |
| `["reviewable-placements"]`                        | `app/seeker/reviews/page.tsx:18` | Invalidated after `createReview`.                                  |
| `["my-reviews"]`                                   | `app/seeker/reviews/page.tsx:19` | Invalidated after `createReview`.                                  |
| `["skills"]`                                       | `components/job-filters.tsx:40`  | `staleTime: Infinity`.                                             |

Pages without query keys: dashboard, applications, application detail, notifications, offers, profile, notification settings, auth pages. These use `useEffect`/`useState` and will keep stale data after mutations unless converted.

## 2. What will hurt a mock-to-HTTP swap

1. **Synchronous render-time lookups.** `getEmployer()` and `getSavedIds()` are synchronous and used during render (`components/vacancies.tsx:41-42`, `:207`). An HTTP call cannot preserve that. Embed `employer` and `saved` in vacancy responses, or replace those calls with cached async queries.
2. **Viewer identity is passed from the client.** `listVacancies(..., viewerId)`, `getMatches(..., viewerId, ...)`, and `apply(..., seekerId)` trust a client argument (`services/seeker/vacancies.ts:5-10`, `applications.ts:6`). The server must derive the user from the session cookie and ignore client-supplied user ids.
3. **Module-global mutable state.** `saved` is a global `Set`, and `store` is a global object shared by all users (`services/seeker/helpers.ts:7-19`). `store.profile` stays the demo seeker (`usr-seeker`) even after signing in as another account, so `listApplications`, `listMyReviews`, `listReviewablePlacements`, `getProfile`, and the default `profileFor` can return the wrong user's data. HTTP removes the state but also removes the implicit cross-page persistence the UI currently assumes.
4. **`sessionStorage` auth is not a session.** `services/auth.tsx:18,26-50` stores `{ userId, activeRole }` in `sessionStorage`; registered users live only in an in-memory `Map` (`:19,77`). The real provider must use Cookie session restore, sign-out, and QueryClient invalidation.
5. **Auth methods return booleans, not errors.** `signIn` returns `false` for every failure, `registerSeeker` always succeeds, and reset/verify only distinguish "expired" (`services/auth.tsx:54-80,92-95`). The UI cannot distinguish invalid credentials, unverified email, duplicate email, rate limits, or server failure.
6. **Mock user objects contain passwords.** `mockUsers` includes `password` and `signIn` spreads the full object into `user` (`mocks/users.ts:4-8`, `services/auth.tsx:55-57`). The HTTP `User` response must never include password or hash material.
7. **Match scoring and reasons are client-only.** `getMatches` computes `score` and `reasons` from the local profile and local vacancies (`services/seeker/vacancies.ts:10`). If the backend does not return both, the "Why this matches" UI disappears or must be redesigned.
8. **Saved-vacancy toggle is not idempotent.** `saveVacancy` flips a `Set` (`services/seeker/vacancies.ts:11`). Retries and double-clicks can produce the opposite state. Use `PUT`/`DELETE` with a desired state, not a blind toggle.
9. **`getSavedIds()` is a synchronous `Set`.** `VacancyCard` initializes local state from it (`components/vacancies.tsx:41`). Replace with `vacancy.saved` from the list response or a cached `savedIds` query; never fetch inside render.
10. **Lists are unbounded arrays sliced in the browser.** Both job pages request everything and implement "Load more" with local `pagination` state (`app/vacancies/page.tsx:21,31,48-59`; `app/seeker/jobs/page.tsx:21,40,66-79`). A server page of 9 items will look like "all results" unless the paging contract is adopted.
11. **Most seeker data is outside TanStack Query.** Applications, application detail, notifications, offers, profile, and preferences use `useEffect` (`app/seeker/dashboard/page.tsx:8`, `applications/page.tsx:3`, `applications/[id]/page.tsx:3`, `notifications/page.tsx:3`, `offers/page.tsx:11-12`, `profile/page.tsx:33-35`, `settings/notifications/page.tsx:3`). Mutations only refresh the current component; other screens stay stale.
12. **`apply` currently performs profile validation on the client.** It checks phone, location, skills, ready CV, duplicate application, closed vacancy, and own vacancy (`applications.ts:6`). The API must re-check all of these; the client should render server `details` instead of maintaining a second rule set.
13. **`apply` does not invalidate anything.** After success, the jobs list, applications list, and dashboard can remain stale. Add invalidation for applications, matches, and dashboard counts.
14. **`createReview` accepts `employerId` from the client.** `reviews.ts:6` trusts the caller's employer id. The server must derive it from the placement and reject mismatches.
15. **`reportListing` creates a notification in the same mock store.** `notifications.ts:4` writes a note and returns `true`. The server should create a moderation report; a notification is a separate server-side effect.
16. **`listApplications` and `getApplication` have no ownership boundary.** `applications.ts:8-9` filter by the global `store.profile.userId` or return any id. The HTTP layer must scope by authenticated seeker and return 403/404 for other users.
17. **Profile autosave has no concurrency control.** Every change/blur calls `updateProfile` (`profile/page.tsx:41-45,105-159`), and the mock overwrites the whole profile object. Rapid edits can arrive out of order; add debounce and a `version`/`If-Match` or a single save action.
18. **Document upload is simulated in the page, not the service.** `profile/page.tsx:55-80` fabricates a `Document` after `setTimeout`; `updateProfile` only persists metadata. A real upload needs a multipart endpoint and server-side status.
19. **Skill search and the shared skills list are static imports.** `profile.ts:20-21` filters a mock array; `job-filters.tsx:40` caches it forever. The backend taxonomy, spelling, and pagination must match or the filter chips drift.
20. **Date and id formats are inconsistent.** Mock ids are `vac-1`, `app-${Date.now()}`, `doc-${Date.now()}`. Dates mix ISO timestamps, date-only strings (`availableFrom`, `offer.startDate`, `interview.date`), and raw ISO rendering (`offers/page.tsx:47`). The contract must fix the format per field; the client must stop parsing ids.
21. **Enums are not aligned.** `JobType` is display-cased (`"Full-time"`), `ApplicationStatus` is uppercase, and profile accommodation is `shared_ok | private_only | either` while vacancy accommodation is `shared | private` (`types/index.ts:4-9,13-20`; `schemas/data.ts:5-33`; `schemas/seeker.ts:3`). Renaming only one side breaks validation and badges.
22. **Vacancy status and vacancy workflow are different concepts.** `VacancyStatus` is `OPEN | CLOSED | DRAFT`; `VacancyWorkflowStatus` is `DRAFT | PENDING_MODERATION | CHANGES_REQUESTED | APPROVED | REJECTED | CLOSED` (`types/index.ts:7`; `lib/status-transitions.ts:16`). Do not collapse them in the API.
23. **`ownVacancy` depends on a mock employer mapping.** `ownedEmployerId` looks up `mockUsers` by seeker id (`helpers.ts:23`). Real authorization must come from the employer memberships in the session, and `ownVacancy` must be server-derived.
24. **`getProfileCompleteness` is synchronous and also called with no argument.** Dashboard relies on the global mock profile (`dashboard/page.tsx:5,8`). If it becomes an endpoint, both callers become async; keeping it pure is the lower-risk choice.
25. **`apiRequest` is not production-hardened yet.** It has no CSRF header, timeout, abort, 401 event, or response validation (`lib/api.ts:28-50`); errors are only normalized into `ApiError`. UI code mostly renders `error.message`, not `code` or `details`.
26. **No backend exists in this repo.** The root contains only `frontend/` plus planning docs. The contract therefore defines the target; it is not generated from a running server yet.
27. **Auth/provider change must clear query cache.** Current keys include `user?.id` and auth can switch active roles. On sign-in, sign-out, and role switch, call `queryClient.clear()` or invalidate all user-scoped keys, otherwise one account can briefly see another account's cached rows.
28. **Dead exports hide integration intent.** `confirmPlacement` and `getApplicationStatusLabel` have no callers, while the employer/admin surfaces are outside this seeker contract. Decide whether to wire or remove them before backend work.

## 3. Proposed service and API design

### 3.1 Service shape

Keep the public function names and module paths so components do not change during the first phase. Put mock and HTTP implementations behind the same names:

```text
services/
  contracts.ts             # response Zod schemas and shared types
  query-keys.ts            # one key factory
  auth.tsx                 # AuthProvider + useAuth + auth operations
  seeker/
    vacancies.ts           # same exports, delegates to mock or http
    applications.ts
    profile.ts
    notifications.ts
    reviews.ts
    helpers.ts             # pure helpers only; no global user state
    http.ts                # HTTP implementation
    mock.ts                # current implementations
```

Selection rule:

```ts
const useMocks = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
export const listVacancies = useMocks ? mockListVacancies : httpListVacancies;
```

Rules:

- Components never import `mocks/` and never call `fetch`; they import `services/`.
- Components use TanStack Query for reads and mutations, including the pages currently using `useEffect`.
- `lib/api.ts` remains the only fetch wrapper; harden it rather than adding a second client.
- Parse every successful response with a Zod schema. On validation failure throw `ApiError` with `code: "INVALID_RESPONSE"` and a request id.
- Do not keep module-global user data. The only module state should be query cache and auth state.

### 3.2 Auth, session, and CSRF

- `AuthProvider` calls `GET /v1/auth/session` on mount to restore `{ user }`; no `sessionStorage` for identity.
- `POST /v1/auth/sign-in` sets the session cookie. `POST /v1/auth/sign-out` clears it and the client clears the QueryClient.
- Mutations send `X-CSRF-Token` from a non-HttpOnly CSRF cookie (or from `GET /v1/auth/csrf`) in addition to the HttpOnly session cookie.
- `setActiveRole` persists the selected role server-side with `PATCH /v1/me/active-role`; the response contains the updated user.
- `markEmailVerified` should refresh the session (`GET /v1/auth/session`) or consume the `user` returned by the verification endpoint. Do not merely flip local state.
- Treat `401` as "session ended": clear auth state, clear the QueryClient, and route to `/sign-in?next=...` while preserving the current path.
- Never return passwords, hashes, reset tokens, or raw verification tokens in JSON.

### 3.3 Errors

All errors use the body already understood by `ApiError`:

```ts
type ErrorBody = {
  code: string;
  message: string;
  requestId: string;
  details?: Record<string, string[]>;
};
```

Required mappings:

| Status | `code` examples                                                                                          | UI behavior                                             |
| ------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 401    | `AUTH_REQUIRED`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED`                                                | Sign-in or session-refresh flow.                        |
| 403    | `FORBIDDEN`, `EMAIL_NOT_VERIFIED`, `ROLE_NOT_ALLOWED`                                                    | Inline message; link to verification/profile.           |
| 404    | `NOT_FOUND`                                                                                              | `ErrorState` or route not-found; do not leak ownership. |
| 409    | `DUPLICATE_APPLICATION`, `VACANCY_CLOSED`, `OWN_VACANCY`, `INVALID_STATE_TRANSITION`, `ALREADY_REVIEWED` | Inline conflict message; refetch.                       |
| 422    | `VALIDATION_ERROR`, `PROFILE_INCOMPLETE`                                                                 | Map `details` to form fields or a summary.              |
| 429    | `RATE_LIMITED`                                                                                           | Show retry-after copy; disable submit.                  |
| 5xx    | `INTERNAL`, `UPSTREAM_ERROR`                                                                             | Generic retry state with request id.                    |

### 3.4 Pagination, filtering, and sorting

```ts
type PageInfo = { nextCursor: string | null; hasMore: boolean; total?: number };
type Page<T> = { items: T[]; pageInfo: PageInfo };
```

- Query: `?cursor=<opaque>&limit=<1..100>`.
- Default `limit=20`; job lists use `9` initially to match `PAGE_SIZE`.
- Cursor is opaque; never derive it from ids in the client.
- Filtering uses the existing `VacancyFilters` fields:
  `search`, `category`, `location`, `jobType`, `skills` (comma-separated), `accommodationProvided` (`true|false`), `accommodationSharing` (`shared|private`), `accommodationCost` (`free|deducted`), `distance` (`on_site|walking|km`), `maxDistanceKm`.
- Job-type values are the existing display values: `Full-time`, `Part-time`, `Contract`, `Internship`.
- Matches sort by server score descending; ties are server-defined but stable.
- The current "Load more" becomes `useInfiniteQuery` with `getNextPageParam: (last) => last.pageInfo.nextCursor`.

### 3.5 Ids, dates, and enums

- Ids are opaque strings generated by the server. The client must not parse prefixes or timestamps.
- Timestamps are ISO 8601 UTC (`createdAt`, `updatedAt`, `appliedAt`, `postedDate`, `closingDate`, `confirmedAt`).
- Date-only fields remain `YYYY-MM-DD`: `availableFrom`, `interview.date`, `offer.startDate`.
- Times remain `HH:mm` in `interview.time` until a timezone is agreed.
- Money remains `salaryTerms` free text plus `deductionAmount` in Naira for now. Do not introduce hourly pay.
- Preserve the existing UI enum values during the first integration:
  - `JobType`: `Full-time | Part-time | Contract | Internship`
  - `VacancyStatus`: `OPEN | CLOSED | DRAFT`
  - `ApplicationStatus`: current uppercase union
  - `ReviewStatus`: `VISIBLE | REPORTED | HIDDEN | REMOVED`
  - Profile sharing: `shared_ok | private_only | either`
  - Vacancy accommodation sharing: `shared | private`
- If the backend prefers canonical enums, add an explicit adapter at the HTTP boundary and test both directions.

### 3.6 Query keys and cache policy

Add a key factory and use it everywhere:

```ts
export const queryKeys = {
  publicVacancies: (filters: VacancyFilters) =>
    ["public-vacancies", filters] as const,
  seekerJobs: (tab: string, filters: VacancyFilters, showAll: boolean) =>
    ["seeker-jobs", tab, filters, showAll] as const,
  savedVacancies: () => ["saved-vacancies"] as const,
  savedVacancyIds: () => ["saved-vacancy-ids"] as const,
  skills: () => ["skills"] as const,
  profile: () => ["profile"] as const,
  applications: () => ["applications"] as const,
  application: (id: string) => ["applications", id] as const,
  notifications: () => ["notifications"] as const,
  unreadCount: () => ["unread-count"] as const,
  notificationPreferences: () => ["notification-preferences"] as const,
  reviewablePlacements: () => ["reviewable-placements"] as const,
  myReviews: () => ["my-reviews"] as const,
  session: () => ["session"] as const,
};
```

Rules:

- Remove `user?.id` from query keys once the server derives identity from the cookie; clear the cache on auth/role changes instead.
- Add keys for `profile`, `applications`, `application`, `notifications`, and `notification-preferences`; the current pages have none.
- Invalidate related keys after mutations:
  - apply: applications, matches/jobs, dashboard counts.
  - save/unsave: saved-vacancies, saved-vacancy-ids, jobs.
  - withdraw/accept/decline/confirm: applications, application(id), offers, dashboard.
  - profile update: profile, completeness if server-owned, matches if preferences changed.
  - mark read: notifications, unread-count.
  - preferences: notification-preferences.
  - review: reviewable-placements, my-reviews, employer review summary if added.
- Do not use `staleTime: Infinity` for skills unless the server list is truly static.

### 3.7 Endpoint map

| Service function                | Method and path                                       | Auth              | Success response                                               | Notes                                                                              |
| ------------------------------- | ----------------------------------------------------- | ----------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| session restore                 | `GET /v1/auth/session`                                | Cookie (optional) | `{ user: User \| null }`                                       | 200 even when signed out.                                                          |
| `signIn`                        | `POST /v1/auth/sign-in`                               | Public            | `{ user: User }`                                               | Sets session cookie.                                                               |
| `signOut`                       | `POST /v1/auth/sign-out`                              | Auth              | `204`                                                          | Clears cookie.                                                                     |
| `registerSeeker`                | `POST /v1/auth/register/seeker`                       | Public            | `{ user: User }`                                               | 201; `409 EMAIL_TAKEN` for a registered email; no password in response.            |
| `registerEmployer`              | `POST /v1/auth/register`                              | Public            | `{ user: User }`                                               | 201; body includes `role: "employer"`; `409 EMAIL_TAKEN`; no password in response. |
| `addRole`                       | `POST /v1/me/roles`                                   | Auth              | `{ ok: true }`                                                 | Adds role membership; client refreshes `GET /v1/auth/session`.                     |
| `setActiveRole`                 | `PATCH /v1/me/active-role`                            | Auth              | `{ user: User }`                                               | Validates role membership.                                                         |
| `requestPasswordReset`          | `POST /v1/auth/password-reset/request`                | Public            | `{ ok: true }`                                                 | 202; always generic.                                                               |
| `resetPassword`                 | `POST /v1/auth/password-reset/confirm`                | Public            | `{ ok: true }`                                                 | 410/`TOKEN_EXPIRED` maps to `reason: "expired"`.                                   |
| `verifyEmail`                   | `POST /v1/auth/email-verification/confirm`            | Public            | `{ ok: true; user?: User }`                                    | 410/`TOKEN_EXPIRED` maps to `reason: "expired"`.                                   |
| `resendVerification`            | `POST /v1/auth/email-verification/resend`             | Auth or email     | `{ ok: true }`                                                 | 202.                                                                               |
| `listVacancies`                 | `GET /v1/vacancies`                                   | Optional          | `Page<Vacancy>`                                                | Server adds `ownVacancy`/`saved`; no viewer id.                                    |
| `getVacancy`                    | `GET /v1/vacancies/{idOrSlug}`                        | Optional          | `Vacancy`                                                      | 404 for absent/closed as policy dictates.                                          |
| `getMatches`                    | `GET /v1/me/matches`                                  | Auth              | `Page<{ vacancy: Vacancy; score: number; reasons: string[] }>` | Server uses profile.                                                               |
| `listSavedVacancies`            | `GET /v1/me/saved-vacancies`                          | Auth              | `Page<Vacancy>`                                                | Filter params supported.                                                           |
| `getSavedIds`                   | `GET /v1/me/saved-vacancy-ids`                        | Auth              | `{ ids: string[] }`                                            | Async replacement; preferably use `vacancy.saved`.                                 |
| `saveVacancy`                   | `PUT /v1/me/saved-vacancies/{vacancyId}` and `DELETE` | Auth              | `{ saved: true }` / `{ saved: false }`                         | Preferred over toggle.                                                             |
| `getEmployer`                   | `GET /v1/employers/{id}`                              | Public            | `Employer`                                                     | Prefer embedding `employer` in vacancy responses.                                  |
| `listSkills`                    | `GET /v1/skills`                                      | Public            | `{ items: string[] }`                                          | Sorted taxonomy.                                                                   |
| `searchSkills`                  | `GET /v1/skills?q={query}&limit=10`                   | Public            | `{ items: string[] }`                                          | Same endpoint.                                                                     |
| `getProfile`                    | `GET /v1/me/seeker-profile`                           | Auth              | `SeekerProfile`                                                | Never expose another seeker's profile.                                             |
| `updateProfile`                 | `PATCH /v1/me/seeker-profile`                         | Auth              | `SeekerProfile`                                                | Partial body; optional version/If-Match.                                           |
| `getProfileCompleteness`        | None                                                  | n/a               | n/a                                                            | Keep pure client function; optional server metrics endpoint later.                 |
| `apply`                         | `POST /v1/applications`                               | Auth              | `Application`                                                  | Body `{ vacancyId }`; Idempotency-Key.                                             |
| `listApplications`              | `GET /v1/me/applications`                             | Auth              | `Page<Application>`                                            | Optional status filter.                                                            |
| `getApplication`                | `GET /v1/me/applications/{id}`                        | Auth              | `Application`                                                  | Ownership enforced.                                                                |
| `withdraw`                      | `POST /v1/me/applications/{id}/withdraw`              | Auth              | `Application`                                                  | State transition; Idempotency-Key.                                                 |
| `acceptOffer`                   | `POST /v1/me/applications/{id}/offer/accept`          | Auth              | `Application`                                                  | State transition.                                                                  |
| `declineOffer`                  | `POST /v1/me/applications/{id}/offer/decline`         | Auth              | `Application`                                                  | State transition.                                                                  |
| `confirmPlacement`              | `POST /v1/me/applications/{id}/placement/confirm`     | Auth              | `Application`                                                  | Future UI; state transition.                                                       |
| `getApplicationStatusLabel`     | None                                                  | n/a               | n/a                                                            | Keep pure formatter or remove.                                                     |
| `listNotifications`             | `GET /v1/me/notifications`                            | Auth              | `Page<Notification> & { unreadCount: number }`                 | Server-scoped.                                                                     |
| `getUnreadCount`                | `GET /v1/me/notifications/unread-count`               | Auth              | `{ count: number }`                                            | Service unwraps to number.                                                         |
| `markRead`                      | `PATCH /v1/me/notifications/{id}`                     | Auth              | `Notification`                                                 | Body `{ read: true }`; idempotent.                                                 |
| `getNotificationPreferences`    | `GET /v1/me/notification-preferences`                 | Auth              | `{ items: NotificationPreference[] }`                          | Locked flags server-owned.                                                         |
| `updateNotificationPreferences` | `PATCH /v1/me/notification-preferences`               | Auth              | `{ items: NotificationPreference[] }`                          | Body only mutable `{ event, enabled }` entries.                                    |
| `reportListing`                 | `POST /v1/vacancies/{id}/reports`                     | Auth              | `{ id: string; status: "RECEIVED" }`                           | 202; service maps to `true`.                                                       |
| `listReviewablePlacements`      | `GET /v1/me/reviewable-placements`                    | Auth              | `{ items: ReviewablePlacement[] }`                             | Only confirmed, unreviewed placements.                                             |
| `listMyReviews`                 | `GET /v1/me/reviews`                                  | Auth              | `{ items: Review[] }`                                          | Reviewer-scoped.                                                                   |
| `createReview`                  | `POST /v1/me/reviews`                                 | Auth              | `Review`                                                       | Body `{ placementId, rating, comment }`; employer derived.                         |

Upload support not currently in `services/`:

| Feature               | Method and path                        | Auth | Success response |
| --------------------- | -------------------------------------- | ---- | ---------------- |
| Upload CV/certificate | `POST /v1/me/documents` (multipart)    | Auth | `Document`       |
| Delete document       | `DELETE /v1/me/documents/{id}`         | Auth | `204`            |
| Retry failed upload   | Re-POST the file; no separate endpoint | Auth | `Document`       |

### 3.8 Request and response schemas

Shared:

```ts
type Page<T> = {
  items: T[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total?: number };
};
type ErrorBody = {
  code: string;
  message: string;
  requestId: string;
  details?: Record<string, string[]>;
};
```

Auth:

```ts
type SignInRequest = { email: string; password: string };
type SignInResponse = { user: User };

type SeekerRegisterRequest = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  acceptTerms: true;
};
type SeekerRegisterResponse = { user: User };

type PasswordResetRequest = { email: string };
type PasswordResetConfirmRequest = { token: string; newPassword: string };
type EmailVerificationConfirmRequest = { token: string };
type ResendVerificationRequest = { email?: string };

type TokenResult = { ok: true; user?: User } | { ok: false; reason: "expired" };
type ActiveRoleRequest = { role: "seeker" | "employer" | "admin" };
```

`User`:

```ts
type User = {
  id: string;
  email: string;
  roles: Array<"seeker" | "employer" | "admin">;
  activeRole: "seeker" | "employer" | "admin";
  emailVerified: boolean;
  seekerProfile?: SeekerProfile;
  employerProfileId?: string;
};
```

Vacancies:

```ts
type Vacancy = {
  id: string;
  slug: string;
  employerId: string;
  title: string;
  category: string;
  location: string;
  jobType: "Full-time" | "Part-time" | "Contract" | "Internship";
  salaryTerms: string;
  skills: string[];
  postedDate: string; // ISO timestamp
  closingDate: string; // ISO timestamp
  status: "OPEN" | "CLOSED" | "DRAFT";
  accommodation: Accommodation;
  description: string;
  ownVacancy?: boolean; // server-derived
  saved?: boolean; // server-derived
  employer?: Employer; // avoids sync getEmployer()
};

type Accommodation = {
  provided: boolean;
  sharing: "shared" | "private";
  cost: "free" | "deducted";
  deductionAmount?: number; // NGN
  distance: "on_site" | "walking" | "km";
  distanceKm?: number;
  meals: boolean;
  utilities: boolean;
  transport: boolean;
};

type Match = { vacancy: Vacancy; score: number; reasons: string[] };
```

Applications:

```ts
type Application = {
  id: string;
  vacancyId: string;
  seekerId: string;
  status:
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "SHORTLISTED"
    | "INTERVIEW_SCHEDULED"
    | "INTERVIEW_COMPLETED"
    | "OFFER"
    | "PLACEMENT"
    | "WITHDRAWN"
    | "REJECTED"
    | "OFFER_DECLINED";
  appliedAt: string;
  updatedAt: string;
  statusHistory: Array<{
    status: Application["status"];
    date: string;
    note?: string;
  }>;
  interview?: {
    date: string;
    time: string;
    mode: "VIDEO" | "PHONE" | "IN_PERSON";
    notes: string;
  };
  offer?: {
    id: string;
    role: string;
    salaryTerms: string;
    startDate: string;
    accommodationTerms: string;
  };
  placement?: { id: string; confirmed: boolean; confirmedAt?: string };
  vacancy?: Vacancy; // optional summary to avoid N+1 getVacancy calls
};

type ApplyRequest = { vacancyId: string };
type ApplicationActionResponse = Application;
```

Profile and skills:

```ts
type SeekerProfile = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  location: string;
  email: string;
  needsAccommodation: boolean;
  accommodationSharing: "shared_ok" | "private_only" | "either";
  maxDistanceKind: "on_site" | "walking" | "km";
  maxDistanceKm: number;
  availableFrom: string; // YYYY-MM-DD
  education: string;
  experience: string;
  skills: string[];
  preferredCategories: string[];
  documents: Document[];
};

type Document = {
  id: string;
  name: string;
  type: "CV" | "CERTIFICATE";
  size: number;
  status: "READY" | "UPLOADING" | "FAILED";
};

type ProfilePatch = Partial<
  Pick<
    SeekerProfile,
    | "fullName"
    | "phone"
    | "location"
    | "needsAccommodation"
    | "accommodationSharing"
    | "maxDistanceKind"
    | "maxDistanceKm"
    | "availableFrom"
    | "education"
    | "experience"
    | "skills"
    | "preferredCategories"
    | "documents"
  >
>;

type SkillsResponse = { items: string[] };
```

Notifications and preferences:

```ts
type Notification = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  href?: string;
};

type NotificationPreference = {
  event: string;
  label: string;
  enabled: boolean;
  locked?: boolean;
  explanation?: string;
};

type NotificationListResponse = Page<Notification> & { unreadCount: number };
type UnreadCountResponse = { count: number };
type NotificationPreferencesResponse = { items: NotificationPreference[] };
type NotificationPreferencesPatch = {
  preferences: Array<{ event: string; enabled: boolean }>;
};

type ReportRequest = { reason: string; details?: string };
type ReportResponse = { id: string; status: "RECEIVED" };
```

Reviews:

```ts
type Review = {
  id: string;
  placementId: string;
  reviewerId: string;
  employerId: string;
  rating: number; // 1..5
  comment: string; // 10..1000
  status: "VISIBLE" | "REPORTED" | "HIDDEN" | "REMOVED";
  createdAt: string;
};

type ReviewablePlacement = {
  id: string;
  employerId: string;
  employerName: string;
  vacancyTitle: string;
  confirmedAt?: string;
};

type CreateReviewRequest = {
  placementId: string;
  rating: number;
  comment: string;
};
type ReviewListResponse = { items: Review[] };
type ReviewablePlacementListResponse = { items: ReviewablePlacement[] };
```

Use `schemas/auth.ts`, `schemas/seeker.ts`, and `schemas/data.ts` as the starting point, but add response schemas and `.strict()` where appropriate. Do not reuse the form schema with `confirmPassword`/`terms` as the API body; map form values to the request.

### 3.9 UI shifts required by the contract

- `VacancyCard`: replace `getEmployer()` and `getSavedIds()` with server fields; keep an optimistic save state but roll back on error.
- Public and seeker job lists: stop passing `user?.id`; use server pagination and `total`.
- Vacancy detail: after `apply`, invalidate applications and matches; show server field errors rather than local pre-checks.
- Dashboard: replace `Promise.all`/`useEffect` with `useQuery` for applications and saved vacancies; use profile query for completeness.
- Applications list/detail: use query keys; avoid `getVacancy` per row if the API embeds vacancy summary.
- Offers: make accept/decline mutations; refetch application lists and detail.
- Notifications: add `["notifications"]` key; keep `["unread-count"]` invalidation; handle pagination.
- Profile: debounce PATCH; stop fabricating uploads; use document endpoint; keep completeness pure.
- Reviews: stop sending `employerId`; invalidate both review keys; handle duplicate/not-confirmed errors.
- Auth: remove `sessionStorage`; restore from session endpoint; clear QueryClient on sign-out and role switch; replace boolean returns with typed errors mapped to UI messages.

## 4. Ordered migration plan

Do these in order; each step should leave the UI working with `NEXT_PUBLIC_USE_MOCKS=true`.

1. **Freeze this contract and add shared response schemas.** Add `contracts.ts`/response Zod schemas and `query-keys.ts`; no component behavior change. Add tests that parse every mock response against the new schemas.
2. **Add the service-selection seam.** Keep current mock functions, add empty HTTP implementations, and switch via `NEXT_PUBLIC_USE_MOCKS`. Wire one read-only call (skills) end to end as a pilot.
3. **Harden `apiRequest`.** Add CSRF header support, timeout/abort, `details`, 401 event, and response validation. Keep `credentials: "include"`.
4. **Add missing query keys and cache invalidation.** Convert dashboard, applications, application detail, notifications, profile, and notification settings to TanStack Query. Add `queryClient.clear()` on sign-in/sign-out/active-role change.
5. **Replace synchronous helpers.** Embed `employer` and `saved` in vacancy responses; remove render-time `getEmployer`/`getSavedIds`. Keep `getProfileCompleteness` pure.
6. **Switch auth.** Implement session restore, sign-in/sign-up/sign-out, active role, email verification, and password reset against the API. Remove `sessionStorage`, stop returning mock booleans, and map `ApiError` to existing UI messages.
7. **Switch public reads.** Vacancies list/detail, employers, skills, and filters. Stop sending `viewerId`; server derives `ownVacancy`/`saved`. Add cursor pagination and `total`.
8. **Switch seeker profile.** GET/PATCH profile, debounce autosave, add real document upload/delete, and handle validation errors inline.
9. **Switch saved vacancies.** Use `PUT`/`DELETE` with desired state, add `saved-vacancy-ids` for initial card state or rely on `vacancy.saved`, and add optimistic rollback.
10. **Switch applications.** Apply, list, detail, withdraw, accept/decline offer, and confirm placement. Add Idempotency-Key, server ownership checks, state-transition errors, and query invalidation.
11. **Switch matches.** Move scoring/reasons to `GET /v1/me/matches`; remove `getMatches` viewer/profile logic; handle empty/insufficient-profile cases.
12. **Switch notifications and reports.** List, unread count, mark read, preferences, and listing reports. Enforce locked preferences on the server and invalidate unread count.
13. **Switch reviews.** Move employer derivation to the server; enforce confirmed placement and duplicate rules; invalidate both review queries and employer summary if present.
14. **Remove mock-only paths and verify.** Delete `sessionStorage` auth, global `store`/`saved`, and client-side profile/duplicate checks that the server now owns. Run `npm.cmd run lint`, `npm.cmd run check:mocks`, and `npm.cmd run build` from `frontend/`; then run contract tests against a real or mocked HTTP server.

## 5. Open decisions before implementation

1. Confirm the API envelope: this contract uses `{ items, pageInfo }`; if the backend uses `{ data, total }`, define the adapter now.
2. Confirm cookie session vs bearer tokens. This contract assumes Cookie + CSRF, matching `apiRequest`'s `credentials: "include"`.
3. Confirm whether vacancy responses embed `employer` and `saved`; otherwise the synchronous helpers need dedicated async replacements.
4. Confirm enum casing with the backend. If canonical enums differ, add a single adapter layer and tests before touching pages.
5. Confirm document storage, max size, MIME rules, and asynchronous scanning status.
6. Confirm whether profile completeness is client-owned or server-owned. Recommended: keep it pure client logic for the first integration.
7. Confirm whether `confirmPlacement` and `getApplicationStatusLabel` should be wired or removed.
8. Confirm the public/private boundary for employer reviews and whether employer/admin surfaces join this contract in phase two.

## 6. Key code references

- Service boundary: `frontend/src/services/auth.tsx`, `frontend/src/services/seeker/*.ts`, `frontend/src/lib/api.ts`.
- Current data shapes: `frontend/src/types/index.ts`, `frontend/src/schemas/{auth,seeker,data}.ts`, `frontend/src/mocks/{seeker,users}.ts`.
- Filters and transitions: `frontend/src/lib/job-filters.ts`, `frontend/src/lib/status-transitions.ts`.
- Highest-risk callers: `frontend/src/components/vacancies.tsx`, `frontend/src/app/vacancies/page.tsx`, `frontend/src/app/seeker/jobs/page.tsx`, `frontend/src/app/seeker/dashboard/page.tsx`, `frontend/src/app/seeker/profile/page.tsx`, `frontend/src/app/(auth)/sign-in/page.tsx`.
