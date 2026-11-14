# Frontend Build Progress Inventory

Evidence-based inventory of `frontend`, prepared from the source files and command results. The admin implementation was not inspected.

## 1. Environment and Git

| Item | Result |
|---|---|
| Node | v24.21.0 |
| npm | 11.19.0 |
| Next | 16.4.6 (`frontend/package.json`) |
| React | 19.3.0 (`frontend/package.json`) |
| react-dom | 19.3.0 (`frontend/package.json`) |
| Tailwind CSS | 4.3.3 (`frontend/package.json`) |
| TypeScript | ^5 (`frontend/package.json`) |
| Branch | `feature/web-app` |
| Git status before report file | Clean |
| Current Git status | `?? build_progress.md` |

Dependencies: `@hookform/resolvers`, `@tanstack/react-query`, `lucide-react`, `next`, `next-themes`, `react`, `react-dom`, `react-hook-form`, `zod`.

Dev dependencies: `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss`, `typescript`.

Recent commits:

1. `0c6c64d New_Base_Design_prototype`
2. `4cdf8ae feat: create next.js app`
3. `75aac10 Initial commit`

Validation:

- `npm.cmd --prefix frontend run lint`: PASS; no warnings or errors reported.
- `npm.cmd --prefix frontend run build`: PASS; 29 routes generated; no warnings or errors reported.

## 2. Route Inventory

| URL | File | Status | Purpose | Load | Empty | Error | Services | Mocks direct | Signed out |
|---|---|---|---|---|---|---|---|---|---|
| `/` | `src/app/page.tsx` | Placeholder only | Landing placeholder | No | No | No | No | No | Open |
| `/sign-in` | `src/app/(auth)/sign-in/page.tsx` | Partial | Sign in and role redirect | Yes | No | Inline | Yes | No | Open |
| `/sign-up` | `src/app/(auth)/sign-up/page.tsx` | Partial | Seeker registration and role choice | No | No | Inline | Yes | No | Open |
| `/verify-email` | `src/app/(auth)/verify-email/page.tsx` | Partial | Mock verification states | No | No | No | Yes | No | Open |
| `/reset-password` | `src/app/(auth)/reset-password/page.tsx` | Partial | Mock reset request/token form | Yes | No | No | No | No | Open |
| `/vacancies` | `src/app/vacancies/page.tsx` | Partial | Public vacancy search | Yes | Yes | No | Yes | No | Open |
| `/vacancies/[slug]` | `src/app/vacancies/[slug]/page.tsx` | Partial | Public vacancy detail | Yes | No | Yes | Yes | No | Open |
| `/seeker/dashboard` | `src/app/seeker/dashboard/page.tsx` | Partial | Application and saved-vacancy dashboard | Yes | Yes | Yes | Yes | No | Guarded |
| `/seeker/jobs` | `src/app/seeker/jobs/page.tsx` | Partial | Matches/all vacancy list | Yes | Yes | No | Yes | No | Guarded |
| `/seeker/jobs/[slug]` | `src/app/seeker/jobs/[slug]/page.tsx` | Partial | Seeker vacancy detail | Yes | No | Yes | Yes | No | Guarded |
| `/seeker/saved` | `src/app/seeker/saved/page.tsx` | Partial | Saved vacancies | Yes | Yes | Inline | Yes | No | Guarded |
| `/seeker/applications` | `src/app/seeker/applications/page.tsx` | Partial | Application pipeline | Yes | Yes | No | Yes | No | Guarded |
| `/seeker/applications/[id]` | `src/app/seeker/applications/[id]/page.tsx` | Partial | Application detail/timeline | Yes | No | Inline | Yes | No | Guarded |
| `/seeker/offers` | `src/app/seeker/offers/page.tsx` | Partial | Offers and placements | Yes | Yes | No | Yes | No | Guarded |
| `/seeker/reviews` | `src/app/seeker/reviews/page.tsx` | Partial | Submit/list reviews | Yes | Yes | Inline | Yes | Yes | Guarded |
| `/seeker/notifications` | `src/app/seeker/notifications/page.tsx` | Partial | Read notifications | Yes | Yes | No | Yes | No | Guarded |
| `/seeker/profile` | `src/app/seeker/profile/page.tsx` | Partial | Profile, skills, documents | Yes | Yes | Inline | Yes | No | Guarded |
| `/seeker/settings/notifications` | `src/app/seeker/settings/notifications/page.tsx` | Partial | Notification preferences | Yes | No | No | Yes | No | Guarded |
| `/employer` | `src/app/employer/page.tsx` | Placeholder only | Employer-coming-soon page | No | No | No | No | No | Open |
| `/safety` | `src/app/safety/page.tsx` | Complete | Safety guidance | No | No | No | No | No | Open |
| `/help` | `src/app/help/page.tsx` | Complete | FAQ/help | No | No | No | No | No | Open |
| `/contact` | `src/app/contact/page.tsx` | Complete | Support contact information | No | No | No | No | No | Open |
| `/terms` | `src/app/terms/page.tsx` | Partial | Terms draft | No | No | No | No | No | Open |
| `/privacy` | `src/app/privacy/page.tsx` | Partial | Privacy draft | No | No | No | No | No | Open |
| `/dev/theme` | `src/app/dev/theme/page.tsx` | Complete | Theme/UI preview | No | Yes | Yes | No | No | Open |
| `/admin/*` | `src/app/admin` | Not inspected | Admin route group | NOT INSPECTED | NOT INSPECTED | NOT INSPECTED | NOT INSPECTED | NOT INSPECTED | NOT INSPECTED |

## 3. Authentication Checklist

| Requirement | Result | Evidence |
|---|---|---|
| Role choice on sign-up | Yes | `src/app/(auth)/sign-up/page.tsx` |
| Employer choice redirects to empty page | Yes | `src/app/(auth)/sign-up/page.tsx`, `src/app/employer/page.tsx` |
| Seeker fields | Yes | Full name, email, phone, password, confirmation, terms; `src/app/(auth)/sign-up/page.tsx` |
| Full-name rule | Yes | Minimum 2 characters; `src/schemas/auth.ts` |
| Email rule | Yes | Valid email; `src/schemas/auth.ts` |
| Phone rule | Yes | Nigerian `+234` or `0` format; `src/schemas/auth.ts` |
| Password rules | Yes | Minimum 8 chars, uppercase, lowercase, number; `src/schemas/auth.ts` |
| Confirmation rule | Yes | Must match; `src/schemas/auth.ts` |
| Terms rule | Yes | Must be accepted; `src/schemas/auth.ts` |
| Sign-in role redirects | Yes | Seeker `/seeker/dashboard`, employer `/employer`, admin `/admin/approvals`; `src/app/(auth)/sign-in/page.tsx` |
| Verify-email states | Partial | Pending, success, expired; mock buttons only; `src/app/(auth)/verify-email/page.tsx` |
| Reset-password steps | Partial | Email request and token form; no actual reset; `src/app/(auth)/reset-password/page.tsx` |
| Route guards | Partial | `/seeker/*` guarded; redirects to `/sign-in?next=%2Fseeker%2Fdashboard`; `src/app/seeker/layout.tsx` |
| Original `next` preserved by guard | No | Guard always uses `/seeker/dashboard`; `src/app/seeker/layout.tsx` |
| Signed-in account menu | Yes | Dashboard, profile, theme, sign-out; `src/components/layout/account-menu.tsx` |
| Switch profile | Partial | Dual-role users only; employer destination is a placeholder; `src/components/layout/account-menu.tsx` |
| Sign-out | Yes | Clears session storage; `src/services/auth.tsx` |
| Mock auth storage | Yes | Session stores only `userId` and `activeRole`; `src/services/auth.tsx` |
| Browser tokens/passwords | Yes | No browser tokens/passwords stored; `src/services/auth.tsx` |
| Demo accounts | Yes | `seeker@demo.com`, `both@demo.com`, `employer@demo.com`, `admin@demo.com`; `src/mocks/users.ts` |

## 4. Job Seeker Feature Checklist

### Seeker shell

- Sidebar links: Dashboard, Find Jobs, Saved, Applications, Offers and Placements, Reviews, Notifications, My Profile. Evidence: `src/app/seeker/SeekerShell.tsx`.
- Mobile menu: Yes. Evidence: `src/app/seeker/SeekerShell.tsx`.
- Notification bell: Partial; count is hardcoded to `1`. Evidence: `src/app/seeker/SeekerShell.tsx`.
- Theme toggle: Yes. Evidence: `src/app/seeker/SeekerShell.tsx`.
- Account menu: Yes. Evidence: `src/components/layout/account-menu.tsx`.
- Switch profile: Partial; dual-role accounts only. Evidence: `src/components/layout/account-menu.tsx`.

### Find Jobs and matching

| Feature | Result | Evidence |
|---|---|---|
| Matches for you tab | Yes | `src/app/seeker/jobs/page.tsx` |
| All vacancies tab | Yes | `src/app/seeker/jobs/page.tsx` |
| Saved tab | No | `src/app/seeker/jobs/page.tsx` |
| Search box | Yes | `src/app/seeker/jobs/page.tsx` |
| Category filter | No | `src/app/seeker/jobs/page.tsx` |
| Location filter | Yes | `src/app/seeker/jobs/page.tsx` |
| Job type filter | No | `src/services/seeker.ts` supports it; UI does not expose it |
| Skills filter | No | `src/services/seeker.ts` supports it; UI does not expose it |
| Accommodation filters | No | Service support exists; UI does not expose them |
| Maximum distance filter | No | Service support exists; UI does not expose it |
| Filters stored in URL | Partial | Search, location, tab only; `src/app/seeker/jobs/page.tsx` |
| Removable filter chips | No | Not found |
| Result count | Yes | `src/app/seeker/jobs/page.tsx` |
| Load more | No | Not found |
| Empty state with clear-filters | Partial | `src/components/vacancies.tsx`; resets to `/vacancies` |
| Match scoring | Yes | Category +4, location +3, matching skills +1 each, accommodation +2; `src/services/seeker.ts` |
| Hides closed vacancies | Yes | `src/services/seeker.ts` |
| Hides already-applied vacancies | Yes | `src/services/seeker.ts` |
| Hides own-employer vacancies | Partial | Apply blocks one hardcoded pair; matching does not filter it |
| Accommodation hard filter | Yes | `src/services/seeker.ts` |
| Show all switch | No | Service parameter exists; no UI switch |
| Why-this-matches tags | Yes | Category, location, skills, accommodation; `src/services/seeker.ts` |

### Vacancy cards and detail

- Card shows posted date, title, employer, verified badge, location, job type, salary, skills, accommodation, closing indicator, Save, and Apply. Evidence: `src/components/vacancies.tsx`.
- Closing information is relative (`Closing soon`, `Closes in N days`), not the actual closing date. Evidence: `src/components/vacancies.tsx`.
- Detail includes all accommodation fields: provided, sharing, cost/deduction, distance/km, meals, utilities, transport. Evidence: `src/components/vacancies.tsx`.
- Detail includes employer summary/rating, Save, Apply, Report this listing, and no-upfront-fees note. Evidence: `src/components/vacancies.tsx`.
- Apply confirmation panel exists. Evidence: `src/components/vacancies.tsx`.
- Apply blocks closed vacancy, duplicate application, own-employer case, and missing READY CV. Evidence: `src/services/seeker.ts`.
- Complete-profile validation is partial because only the CV check is enforced. Evidence: `src/services/seeker.ts`.
- Signed-out Save and Apply redirect to sign-in with a vacancy `next` parameter. Evidence: `src/components/vacancies.tsx`.

### Dashboard, applications, offers, and reviews

| Feature | Result | Evidence |
|---|---|---|
| Completeness banner | Partial; banner exists but completeness is not calculated | `src/app/seeker/dashboard/page.tsx` |
| Counts by stage | Partial; active, offers, saved, placed only | `src/app/seeker/dashboard/page.tsx` |
| Recent applications | Yes | `src/app/seeker/dashboard/page.tsx` |
| Offers waiting | Yes | `src/app/seeker/dashboard/page.tsx` |
| Saved preview | Yes | `src/app/seeker/dashboard/page.tsx` |
| Stay safe card | Yes | `src/app/seeker/dashboard/page.tsx` |
| Application tabs/status/dates | Yes | `src/app/seeker/applications/page.tsx` |
| Status timeline | Yes | `src/app/seeker/applications/[id]/page.tsx` |
| Interview details | Yes | `src/app/seeker/applications/[id]/page.tsx` |
| Offer panel | Yes | `src/app/seeker/applications/[id]/page.tsx` |
| Withdraw before offer | Partial; also blocked after rejection, placement, and decline | `src/services/seeker.ts` |
| Rejection message | Yes | `src/app/seeker/applications/[id]/page.tsx` |
| Accept/decline offers | Yes | `src/app/seeker/offers/page.tsx` |
| No platform payment note | Yes | `src/app/seeker/offers/page.tsx` |
| Placement states | Partial | `src/app/seeker/offers/page.tsx` |
| Reviews after confirmed placement | Yes | `src/services/seeker.ts` |
| One review per placement | Yes | `src/services/seeker.ts` |
| Written reviews list | Yes | `src/app/seeker/reviews/page.tsx` |

### Notifications, profile, settings, and saved vacancies

| Feature | Result | Evidence |
|---|---|---|
| Read/unread notifications | Yes | `src/app/seeker/notifications/page.tsx` |
| Notification links | Yes | `src/app/seeker/notifications/page.tsx` |
| Bell count updates | No; hardcoded `1` | `src/app/seeker/SeekerShell.tsx` |
| Profile sections | About, Skills, Preferred categories, Education and experience, Accommodation needs, Available from, Documents | `src/app/seeker/profile/page.tsx` |
| Accommodation needs | Yes | `src/app/seeker/profile/page.tsx` |
| Available-from date | Yes | `src/app/seeker/profile/page.tsx` |
| Skills autocomplete | Yes; maximum 8 | `src/app/seeker/profile/page.tsx` |
| Preferred categories | Yes | `src/app/seeker/profile/page.tsx` |
| Completeness meter | Partial; hardcoded `75%` | `src/app/seeker/profile/page.tsx` |
| Draft auto-save | Yes | `src/app/seeker/profile/page.tsx` |
| Document type/size checks | Yes; PDF/DOC/DOCX under 5 MB | `src/app/seeker/profile/page.tsx` |
| Document failed state | Partial; validation failure exists, simulated upload always becomes READY | `src/app/seeker/profile/page.tsx` |
| Notification toggles | Yes | `src/app/seeker/settings/notifications/page.tsx` |
| Locked emails | Email verification, password reset, security alerts, offers | `src/mocks/seeker.ts` |
| Saved from cards/detail | Yes | `src/components/vacancies.tsx` |
| Public vacancies signed out | Yes | `src/app/vacancies/page.tsx` |
| Public vacancy detail signed out | Yes | `src/app/vacancies/[slug]/page.tsx` |

## 5. Safety and Help Pages

| Page | Status | Legal draft marker |
|---|---|---|
| `/safety` | Real content | No |
| `/help` | Real FAQ content | No |
| `/contact` | Real contact content | No |
| `/terms` | Draft content | Yes |
| `/privacy` | Draft content | Yes |

Evidence: corresponding files under `frontend/src/app`.

## 6. Design System Check

Fonts are loaded with `next/font/google` in `src/app/layout.tsx`:

- Syne → `--font-display` → headings/display.
- Inter → `--font-body` → body text.
- JetBrains Mono → `--font-mono` → monospace labels.

Evidence: `src/app/layout.tsx`, `src/app/globals.css`.

### Color tokens

Specified light values all match:

`background #F7F5EF`, `surface #FFFFFF`, `surface-sunken #EFECE3`, `border #E2DED2`, `text #0B0B0D`, `text-secondary #4A4A4E`, `text-muted #6B6B70`, `accent #D4AF37`, `accent-hover #BF9E32`, `accent-contrast #08080A`, `accent-text #6F5500`, `success #0A7F47`, `danger #C62828`, `warning #B45309`, `info #1D5FBF`.

Specified dark values all match:

`background #08080A`, `surface #0E0E10`, `surface-raised #161512`, `border #212123`, `text #FFFFFF`, `text-secondary #A2A2A0`, `text-muted #8A8A8C`, `accent #D4AF37`, `accent-hover #E2BE4D`, `accent-text #D4AF37`, `success #06CA68`, `danger #EF5350`, `warning #F2994A`, `info #4DA3FF`.

Extra tokens not included in the supplied specification: light `surface-raised`; dark `surface-sunken`; `accent-contrast`, `accent-soft`, `accent-soft-text`, `focus-ring`, and tone-specific tokens. No specified token mismatches were found.

Raw color usage outside `src/app/globals.css` and excluding admin: 0 occurrences in 0 files.

Dark utility-class usages inside components: 0. The `.dark` selector exists in `src/app/globals.css`.

Theme toggle: Light, Dark, System. Theme is remembered by `next-themes`; hydration suppression and the provider prevent the initial flash. Evidence: `src/app/providers.tsx`, `src/app/layout.tsx`.

### UI kit

All UI components are exported from `src/components/ui/index.tsx`; no separate UI component files exist.

Existing: Button, Chip, Input, Textarea, Select, Checkbox, RadioGroup, Field, PasswordInput, Badge, Card, Tabs, Modal, Toast, Skeleton, EmptyState, ErrorState with optional retry, ThemeToggle.

Partial: StatusBadge exists, but its mapper covers generic pending/approved/verified/needs-info/rejected/draft/under-review values rather than a complete application, vacancy, verification, and review status mapping.

Missing: Load more.

`/dev/theme` exists and displays token swatches, theme selection, buttons, chip, status badge, field, select, skeleton, empty state, and error state. Evidence: `src/app/dev/theme/page.tsx`.

## 7. Data Contract

### Schemas

- `src/schemas/auth.ts`: seeker sign-up and sign-in.
- `src/schemas/seeker.ts`: accommodation, seeker profile, reviews.

Confirmed:

- Seeker accommodation needs: yes.
- Sharing preference: yes.
- Maximum distance: yes.
- Available-from date: yes.
- Vacancy skill-tag maximum of 8: no vacancy schema; profile UI limits seeker skills to 8.
- Vacancy closing date: type exists; no vacancy Zod schema.
- Notification preferences: type exists; no Zod schema.

Evidence: `src/schemas/seeker.ts`, `src/types/index.ts`, `src/app/seeker/profile/page.tsx`.

### Status transitions

`src/lib/status-transitions.ts` covers application statuses only: submitted, under review, shortlisted, interview scheduled, interview completed, offer, placement, withdrawn, rejected, and offer declined. It exports `canTransition`.

### Mock data

| Entity | Count |
|---|---:|
| Vacancies | 14 |
| Employers | 5 |
| Skills | 40 |
| Seekers | 2 mock users with seeker profiles |
| Applications | 8 |
| Applications by status | One each: submitted, under review, shortlisted, interview scheduled, interview completed, offer, placement, rejected |
| Interviews | 2 |
| Offers | 2 |
| Placements | 1 |
| Reviews | 1 |
| Notifications | 2 |

Cities: Lagos, Abuja, Port Harcourt, Ibadan, Kano.

Accommodation varieties: not provided; shared/free/on-site; private/deducted/walking; shared/free/3 km.

Evidence: `src/mocks/seeker.ts`, `src/mocks/users.ts`.

### Service layer

`src/services/seeker.ts` exports:

`listVacancies`, `getVacancy`, `getMatches`, `saveVacancy`, `listSavedVacancies`, `apply`, `withdraw`, `listApplications`, `getApplication`, `acceptOffer`, `declineOffer`, `confirmPlacement`, `createReview`, `reportListing`, `listNotifications`, `markRead`, `getProfile`, `updateProfile`, `getNotificationPreferences`, `updateNotificationPreferences`, `searchSkills`, `getEmployer`, `getSavedIds`, `getApplicationStatusLabel`.

Business rules:

| Rule | Result |
|---|---|
| No duplicate applications | Yes |
| Cannot apply to closed vacancy | Yes |
| Cannot apply to own-employer vacancy | Partial; hardcoded IDs |
| Application requires complete profile and CV | Partial; only READY CV is checked |
| Withdraw only before offer | Partial; additional terminal states are blocked |
| Reviews require confirmed placement | Yes |
| One review per placement | Yes |

`src/lib/api.ts`: NOT FOUND. No API client wrapper is used.

## 8. Quality Scan

Payment wording:

- `payouts`: `src/app/terms/page.tsx:1`.
- `referral`: `src/app/terms/page.tsx:1`.
- `hourly`, `per hour`, `USD`, and literal `$`: no hits.

Storage:

- `sessionStorage`: `src/services/auth.tsx`; stores `userId` and `activeRole` under `deexon-mock-session`.
- `localStorage`: NOT FOUND.

Counts:

| Item | Count |
|---|---:|
| `any` types | 0 |
| `console.log` | 0 |
| `TODO` | 0 |
| `FIXME` | 0 |
| `lorem` | 0 |
| User-facing placeholder attributes | 5 |

Accessibility signals:

| Signal | Count |
|---|---:|
| `aria-live` | 2 |
| `role=` | 13 |
| `aria-label` | 10 |
| `focus-visible` | 1 |
| `prefers-reduced-motion` | 1 |

No test files or test script were found. No `next/image`, plain `<img>`, or remote image URLs were found.

Evidence: `src` scan excluding admin.

## 9. IMPLEMENTATION_LOG.md

- **2026-11-14 — Seeker experience foundation:** Added typed seeker domain models, Zod schemas, transition rules, Nigerian mock data, simulated service layer, guarded seeker shell, vacancy routes, match scoring, dashboard, applications, offers, reviews, notifications, profile, settings, and informational pages. Log validation: lint passed with non-blocking navigation warnings; build passed.
  - Remaining work: `- Expand vacancy filters, URL chips, and load-more behavior.`

- **2026-11-14 — Vacancy actions and profile documents:** Added report modal, apply confirmation, apply errors, save feedback, saved route, document validation/progress, and router navigation. Validation: lint passed without warnings; build passed.

- **2026-11-14 — Saved vacancies and upload validation:** Added guarded saved route states, document upload controls, extension/size checks, simulated progress, and saved document state. Validation: lint passed; build passed with 29 routes. Follow-up added account-menu focus management.

- **2026-11-14 — Full seeker profile editor:** Added full profile sections, autosave feedback, skill search with eight-skill limit, accommodation/distance controls, document validation/progress, and privacy note. Validation: lint passed; build passed with 29 routes.

- **2026-11-14 — Signed-in state and shared account menu:** Added account menu, accessible dropdown behavior, role switching, theme/sign-out controls, session restoration state, email verification state/toasts, auth redirects, profile card, and dashboard role display. Validation: lint passed; build passed with 29 routes.

Evidence: `frontend/IMPLEMENTATION_LOG.md`.

## 10. Top Gaps

### Real defects

1. Guard loses the requested destination — `src/app/seeker/layout.tsx`; every unauthenticated seeker request redirects to the dashboard instead of preserving the original `next`.
2. Notification count is hardcoded — `src/app/seeker/SeekerShell.tsx`; the bell always displays `1`.
3. Profile completeness is hardcoded — `src/app/seeker/profile/page.tsx`; it always displays `75%`.
4. Own-employer validation is hardcoded — `src/services/seeker.ts`; only one employer/user pair is checked.
5. Match results do not exclude own-employer vacancies — `src/services/seeker.ts`; the rule is enforced only during apply.
6. Document upload never reaches FAILED — `src/app/seeker/profile/page.tsx`; simulated uploads always become READY after validation.
7. Reset password is non-functional — `src/app/(auth)/reset-password/page.tsx`; forms only show a success message.
8. Email verification is mock-only — `src/app/(auth)/verify-email/page.tsx`; buttons simulate verification and expiry.
9. Application transitions are unused — `src/lib/status-transitions.ts`, `src/services/seeker.ts`; statuses are assigned directly.
10. Review form uses hardcoded placement/employer IDs — `src/app/seeker/reviews/page.tsx`; users cannot select an eligible confirmed placement.

### Missing features

11. Vacancy filtering is incomplete — `src/app/seeker/jobs/page.tsx`; category, job type, skills, accommodation, cost, sharing, and distance controls are missing.
12. No load-more behavior — `src/app/seeker/jobs/page.tsx`; all matching vacancies render at once.
13. No Saved tab in Find Jobs — `src/app/seeker/jobs/page.tsx`; saved vacancies are a separate route.
14. Employer experience is absent — `src/app/employer/page.tsx`; employer approval and vacancy management are placeholders.
15. No automated tests or API layer — `frontend/package.json`, missing `src/lib/api.ts`; behavior is mock-only and untested.
