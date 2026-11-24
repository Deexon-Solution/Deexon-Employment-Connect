OUTDATED: see frontend/IMPLEMENTATION_LOG.md for the current state.

# Deexon Employment Connect Frontend Overview

## 1. Current status

The repository is currently on the `feature/web-app` branch and contains the first functional frontend milestone for Deexon Employment Connect.

The frontend is a Next.js application focused on an administrator reviewing and approving:

- Job seeker accounts
- Employer accounts

The current implementation is intentionally frontend-only. It does not connect to a backend, database, authentication provider, AI service, media service, or external API. All displayed accounts, counts, statuses, verification checks, and review actions are local mock data rendered in the browser.

The current product direction is:

```text
Admin workspace
  -> Account approval queue
      -> Job seeker approvals
      -> Employer approvals
      -> Pending review
      -> Needs information
      -> Approved
      -> Account detail review
      -> Approve / decline / request information
```

## 2. Branch and repository state

### Active branch

```text
feature/web-app
```

This branch tracks:

```text
origin/feature/web-app
```

The `main` branch was not used for implementation.

### Recent repository history

The frontend branch was created from the initial Next.js application commit:

```text
4cdf8ae feat: create next.js app
75aac10 Initial commit
```

### Current worktree changes

The frontend changes currently exist as working-tree changes and have not been committed:

```text
M frontend/package-lock.json
M frontend/src/app/globals.css
M frontend/src/app/layout.tsx
M frontend/src/app/page.tsx
?? BLUEPRINT.md
```

`BLUEPRINT.md` is the earlier architectural blueprint. It is documentation only and is not part of the application runtime.

## 3. Technology stack

### Framework

- Next.js `16.4.6`
- React `19.3.0`
- React DOM `19.3.0`
- TypeScript `^5`
- App Router structure under `frontend/src/app`

### Styling

- Tailwind CSS `4.3.3` is installed and imported through `globals.css`.
- The current dashboard uses custom CSS classes and CSS variables rather than utility classes for most of the UI.
- The styling is intentionally self-contained and does not depend on proprietary assets.

### Tooling

- ESLint `9`
- `eslint-config-next`
- TypeScript build checking through Next.js
- Next.js Turbopack build pipeline

### Package scripts

From `frontend/package.json`:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

## 4. Frontend file structure

Current relevant structure:

```text
Deexon-Employment-Connect/
├── BLUEPRINT.md
├── FRONTEND_OVERVIEW.md
├── README.md
└── frontend/
    ├── AGENTS.md
    ├── eslint.config.mjs
    ├── next.config.ts
    ├── package.json
    ├── package-lock.json
    ├── public/
    │   ├── file.svg
    │   ├── globe.svg
    │   ├── next.svg
    │   ├── vercel.svg
    │   └── window.svg
    ├── src/
    │   └── app/
    │       ├── favicon.ico
    │       ├── globals.css
    │       ├── layout.tsx
    │       └── page.tsx
    ├── tsconfig.json
    └── README.md
```

The public SVG files are still the default files created by the Next.js starter and are not currently used by the approval dashboard.

## 5. Current page architecture

There is currently one application route:

```text
/
```

The route renders the approval workspace directly from `src/app/page.tsx`.

The page is a client component because it uses React state for:

- Current account type
- Current status filter
- Selected applicant
- Temporary toast messages

The current component hierarchy is contained in one file:

```text
Home
├── Sidebar
│   ├── Brand
│   ├── WorkspaceSwitcher
│   ├── MainNavigation
│   └── AdminProfile
├── Topbar
│   ├── Breadcrumbs
│   ├── Notifications button
│   └── Admin avatar
├── PageHeading
│   └── Export list action
├── SummaryGrid
│   ├── Awaiting review
│   ├── Approved this month
│   ├── Needs information
│   └── Average review time
├── RoleTabs
│   ├── Job seekers
│   └── Employers
├── Search and filter toolbar
├── ApprovalPanel
│   ├── StatusTabs
│   ├── Account count
│   └── ApplicantList
│       └── ApplicantRow
└── DetailPanel
    ├── Account heading
    ├── Account identity
    ├── Application details
    ├── Verification checklist
    ├── Review note
    └── Approval actions
```

The `SummaryCard` and `DetailField` pieces are already extracted as local helper components. The larger sections are still written directly inside `Home` and should be split into reusable components when backend integration begins.

## 6. Implemented user experience

### 6.1 Sidebar

The left navigation includes:

- Deexon branding
- Workspace selector
- Approvals
- Job listings
- People
- Reports
- Help center
- Current administrator profile

Only the Approvals view is functional. The other navigation items are present as visual placeholders with anchor links.

### 6.2 Top bar

The top bar includes:

- Workspace breadcrumb
- Notification icon with notification indicator
- Administrator avatar

The notification icon is currently visual only.

### 6.3 Summary cards

The dashboard displays four summary cards:

1. Awaiting review
2. Approved this month
3. Needs information
4. Average review time

The values are hardcoded display values:

```text
Awaiting review: 8
Approved this month: 42
Needs information: 5
Average review time: 1.8d
```

These are not calculated from the local applicant array and should be replaced with API-derived metrics later.

### 6.4 Account type tabs

The role tabs switch between:

- Job seekers
- Employers

Switching roles:

- Changes the visible account list
- Resets the status filter to `All`
- Selects the first account for the new role

The displayed role counts are static:

```text
Job seekers: 5
Employers: 3
```

The mock data currently contains fewer records than those displayed counts. This is intentional placeholder content and should be reconciled when real data is available.

### 6.5 Status filters

The account queue supports:

- All
- Pending review
- Needs info
- Approved

Filtering is performed in memory using `useMemo`.

### 6.6 Account list

Each account row displays:

- Initials avatar
- Name
- Focus area or organization category
- Location
- Account status
- Submission time

Selecting a row updates the detail panel.

### 6.7 Account detail panel

The detail panel displays:

- Account type
- Account name
- Internal account ID
- Email address
- Location
- Focus area
- Submission time
- Account type
- Verification checklist
- Review note

The current sample account IDs use two prefixes:

```text
JS-####  Job seeker
EM-####  Employer
```

### 6.8 Approval actions

The detail panel has three actions:

- Decline
- Request info
- Approve account

At present, these actions only show a temporary toast notification. They do not update the selected account or persist a status change.

The export action also only displays a toast:

```text
Export prepared
```

## 7. Current local data model

The local model is defined in `frontend/src/app/page.tsx`:

```ts
type Role = "job-seeker" | "employer";

type Status = "Pending review" | "Approved" | "Needs info";

type Applicant = {
  id: string;
  name: string;
  initials: string;
  role: Role;
  status: Status;
  submitted: string;
  location: string;
  focus: string;
  email: string;
  checks: string[];
  note: string;
};
```

The current mock records represent:

- Amara Okafor: job seeker, pending review
- Northstar Labs: employer, pending review
- David Mensah: job seeker, needs information
- Hearth & Finch: employer, approved
- Sofia Alvarez: job seeker, approved

The data is declared as a module-level constant:

```ts
const applicants: Applicant[] = [...]
```

This means:

- Data is reset on page reload.
- Multiple browser sessions do not share state.
- Actions cannot be audited.
- There is no authorization enforcement.
- There is no optimistic update or server confirmation.

## 8. State management

The current app uses local React state:

```ts
const [role, setRole] = useState<Role>("job-seeker");
const [filter, setFilter] = useState<"All" | Status>("All");
const [selectedId, setSelectedId] = useState("JS-1048");
const [toast, setToast] = useState("");
```

Derived account visibility is calculated with:

```ts
useMemo(...)
```

There is currently no:

- Global state library
- Server-state library
- API client
- Authentication context
- Permission context
- Form library
- Schema validation
- Error boundary
- Request loading state
- Request retry state
- Pagination
- Server-side filtering

For the next phase, the preferred separation is:

```text
TanStack Query
  -> server data, caching, mutations, invalidation

React state or XState
  -> selected account, dialogs, review workflow state

Zod
  -> API response and form validation

Auth provider/context
  -> administrator identity and permissions
```

## 9. Styling and visual system

The dashboard uses a light, administrative workspace aesthetic:

- White cards and panels
- Very light gray page background
- Purple primary accent
- Green approval indicators
- Orange information/pending indicators
- Blue information summary indicator
- Compact typography
- Thin borders
- Rounded cards and controls

Main CSS variables:

```css
--background: #f7f8fb;
--foreground: #20232d;
--muted: #7d8494;
--line: #e8eaf0;
--purple: #6f5ce7;
--purple-dark: #5846d1;
```

The stylesheet includes responsive behavior:

- Below `1050px`, the sidebar narrows and the detail panel stacks below the list.
- Below `700px`, the sidebar hides, the page becomes single-column, summary cards become two columns, and the toolbar wraps.

The CSS is currently in one global file. It should eventually be divided into:

```text
src/
  components/
    layout/
    approvals/
  styles/
    tokens.css
    globals.css
```

## 10. Accessibility status

Current positive behavior:

- Main navigation has an accessible label.
- Role tabs use `role="tab"` and `aria-selected`.
- Search input has an accessible label.
- Notification and close buttons have accessible labels.
- Buttons are actual `<button>` elements rather than clickable generic containers.

Current gaps:

- The tablist does not yet expose keyboard arrow-key behavior.
- The tab panels do not have explicit `aria-controls` or `tabpanel` relationships.
- The close button does not close the detail panel.
- The search input has no filtering behavior.
- Toast messages are not marked with `role="status"` or `aria-live`.
- Color is still used heavily to communicate status.
- The decorative icon characters should eventually be replaced with a consistent icon library or accessible SVG icons.
- Focus-visible styles are not explicitly defined.
- The navigation anchor targets for Jobs, People, Reports, and Help do not currently lead to implemented sections.

## 11. Backend and integration boundary

No backend code has been added in this phase.

The frontend currently has no connection to:

- PostgreSQL
- REST or GraphQL endpoints
- Authentication
- Employer identity verification
- Job seeker identity verification
- Email delivery
- File uploads
- Admin permissions
- Audit logs
- Notifications

The expected future API responsibilities are:

```text
GET    /v1/admin/approvals
GET    /v1/admin/approvals/{id}
POST   /v1/admin/approvals/{id}/approve
POST   /v1/admin/approvals/{id}/request-information
POST   /v1/admin/approvals/{id}/decline
GET    /v1/admin/approval-metrics
GET    /v1/admin/me
```

The first backend integration should preserve the current UI shape while replacing the local data source. It should not introduce AI or interview functionality.

Recommended approval mutation response:

```json
{
  "id": "JS-1048",
  "status": "Approved",
  "updatedAt": "2026-11-14T00:00:00.000Z",
  "updatedBy": {
    "id": "admin-001",
    "name": "Jordan Okoye"
  }
}
```

Every approval action should be:

- Authenticated
- Authorized
- Idempotent
- Audited
- Reflected in the UI only after server confirmation

## 12. Validation completed

The following checks passed after the current implementation:

```text
npm.cmd run build
npm.cmd run lint
```

The production build completed successfully with the static route:

```text
/
```

The current page is statically generated by Next.js, with client-side interactivity hydrated in the browser.

The dependency installation completed successfully. npm reported seven moderate audit findings. These have not yet been automatically fixed because automatic dependency upgrades could change the Next.js toolchain and should be reviewed separately.

## 13. How to run the frontend

From the repository:

```powershell
Set-Location C:\Users\USER\desktop\Deexon-Employment-Connect\frontend
npm.cmd install
npm.cmd run dev
```

Then open:

```text
http://localhost:3000
```

For a production-style local run:

```powershell
npm.cmd run build
npm.cmd run start
```

Because PowerShell script execution is restricted in the current environment, `npm.cmd` is used instead of `npm`.

## 14. Recommended next implementation phases

### Phase 1: make the prototype behavior complete

Before connecting a backend:

1. Make search filter accounts by name, ID, email, focus, and location.
2. Make the Filter button open a status/account-type filter popover.
3. Make the sort control change the list order.
4. Make Approve update the local selected account to Approved.
5. Make Decline update the local selected account to Declined.
6. Make Request info update the local selected account to Needs info.
7. Make the close button hide the detail panel and support reopening.
8. Derive summary counts from the current local collection.
9. Add a confirmation dialog for decline.
10. Add success and error toast semantics with `aria-live`.

### Phase 2: extract the frontend architecture

Move the current one-file implementation into:

```text
frontend/src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── approvals/
│   │   ├── account-detail.tsx
│   │   ├── account-list.tsx
│   │   ├── account-row.tsx
│   │   ├── approval-actions.tsx
│   │   ├── approval-filters.tsx
│   │   └── approval-summary.tsx
│   ├── layout/
│   │   ├── admin-sidebar.tsx
│   │   ├── topbar.tsx
│   │   └── workspace-switcher.tsx
│   └── ui/
│       ├── avatar.tsx
│       ├── button.tsx
│       ├── status-pill.tsx
│       └── toast.tsx
├── lib/
│   ├── api-client.ts
│   ├── formatters.ts
│   └── permissions.ts
├── types/
│   └── approvals.ts
└── mocks/
    └── approvals.ts
```

### Phase 3: add authentication and API data

1. Add administrator sign-in.
2. Add a protected admin route group.
3. Add a typed API client.
4. Load real approval queue data.
5. Add loading skeletons.
6. Add empty, error, and retry states.
7. Add server-backed mutations.
8. Refresh or invalidate the queue after each action.

### Phase 4: add real approval workflow

1. Add job seeker and employer account creation flows.
2. Add application/profile completion states.
3. Add document and profile review.
4. Add information-request messages.
5. Add email notifications.
6. Add audit history.
7. Add role-based access control for administrators and reviewers.

### Phase 5: quality and production readiness

1. Add component tests.
2. Add browser tests for approval actions.
3. Add API contract tests.
4. Add accessibility testing.
5. Add error monitoring.
6. Add performance budgets.
7. Add data retention and privacy controls.

## 15. Current risks and technical debt

### Mock data can appear real

The current interface looks like a functioning admin dashboard, but none of the approval actions persist. This should be made obvious in development or replaced quickly with a local state mutation layer.

### Static metrics do not match the sample list

The summary cards and role counts are hardcoded separately from the account array. They may disagree with the visible records.

### The entire page is a single component

This is acceptable for the first visual milestone, but future changes will become difficult without extracting the list, filters, detail panel, and layout shell.

### Placeholder navigation

The sidebar navigation suggests Jobs, People, Reports, and Help pages that do not exist yet.

### No permission model

The current interface assumes the viewer is an administrator. A production app must not rely on the client to decide whether approval actions are allowed.

### No server confirmation

The UI currently shows success-like messages without a real mutation. The production version must distinguish:

```text
Action requested
Action confirmed
Action failed
Action pending retry
```

### npm audit findings

The installed dependency tree has seven moderate audit findings. These should be reviewed after the initial UI direction is accepted and before deployment.

## 16. Definition of done for the next milestone

The next frontend milestone should be considered complete when:

- Search works against all visible account fields.
- Filters and sorting work together.
- Approve, decline, and request-information actions update local state.
- Summary metrics are derived from the same data source as the list.
- Detail panel can be opened and closed.
- The UI displays loading, empty, and error states.
- Keyboard navigation and visible focus states are supported.
- The approval components are split into maintainable files.
- The page remains responsive at desktop, tablet, and mobile widths.
- `npm.cmd run lint` passes.
- `npm.cmd run build` passes.

