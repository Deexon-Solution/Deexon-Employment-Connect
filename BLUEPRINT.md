# micro1.ai Public Frontend Architectural Blueprint

> **Scope and method**
>
> This document maps the publicly reachable frontend of `https://www.micro1.ai` as observed on 2026-11-12. REA was used for controlled browser/static bundle inspection without reproducing minified bundles or proprietary media. Public HTML and bounded request-shape inspection were used only to extract architecture signals, routes, and endpoint candidates.
>
> Evidence anchors:
>
> - `ev_368801081d857c2b5e009312b8e5bc038f2fc99f75dd53b92f1c3c2688748662`: REA web-bundle analysis of the homepage; five scripts parsed successfully, with no statically identified routes or endpoints in the captured homepage scripts.
> - `ev_01a0c141fcc197a7df65670bf56365ba73825f8f0b88b610926f1df89a683bd8`: REA browser target discovery; public target resolved to `https://www.micro1.ai/`.
> - `ev_94922b3b67b66897a616625f45ebe6b818aa544eaf7770bb26d8732dfaddccc6`: REA passive page inspection of the public homepage; DOM, scripts, resources, network metadata, storage fingerprints, and WebSocket shape collection were requested.
> - `ev_38c6fcd636f1b1f3d0a3bcda9bdecd0ae16259a40186d514e556cf583b244ac6`: REA controlled capture of `/experts/opportunities`; network events were collected without request/response bodies.
>
> REA reports are observations of a shipped public page and bounded capture window. They do not prove server-side implementation, complete route coverage, or authenticated product behavior.

## 1. Executive summary

The public site is primarily a **Webflow-hosted marketing and content frontend**, not a single-page product application. The homepage declares Webflow site/page identifiers and loads Webflow-hosted CSS and JavaScript. The public expert opportunities page adds a small custom client-side jobs portal that calls a production API with a JSON POST request.

Observed public stack:

- **Rendering/content:** Webflow CMS/page templates and Webflow-hosted assets.
- **DOM/runtime helpers:** jQuery 3.5.1.
- **Motion:** GSAP 3.15.0 and ScrollTrigger.
- **Custom behavior:** site-specific JavaScript bundles plus inline page logic.
- **Data access:** `fetch()` to `https://prod-api.micro1.ai/api/v1/job/portal`, with a development API selected when hosted on `webflow.io`.
- **Public route model:** server-rendered/document routes with shared navigation, footer, legal, content, and campaign pages.
- **Product boundary:** public pages link into candidate/job flows, but authenticated onboarding, interview runtime, scoring, and vetting state are not exposed by the public shell.

Recommended implementation: keep a lightweight SEO/content shell, but move candidate and employer workflows into a typed application with a stable API contract, event-driven interview state, resumable media uploads, and an auditable vetting pipeline.

## 2. Frontend technology and runtime model

### 2.1 Observed technology

The homepage HTML contains:

- Webflow markers: `data-wf-domain`, `data-wf-page`, and `data-wf-site`.
- Webflow stylesheet hosted from `cdn.prod.website-files.com`.
- Webflow site JavaScript hosted from the same CDN.
- jQuery 3.5.1 from CloudFront.
- GSAP 3.15.0 and `ScrollTrigger`.
- A consent-management loader from DataGrail.
- Site-specific external script references, including a worker-hosted script and a local-development-looking `127.0.0.1:8080` reference in the public HTML. Treat the latter as an operational/configuration smell, not as a required production dependency.

### 2.2 Styling

The styling setup is currently Webflow-generated CSS with page/component utility classes, responsive breakpoints, animation attributes, and embedded style blocks. The public pages use a design-system-like vocabulary in class names, but the canonical tokens are generated/managed by Webflow rather than represented as a typed source package.

Recommended replacement for product surfaces:

- Tailwind CSS or vanilla-extract for local, typed design tokens.
- Radix UI primitives for accessible dialogs, menus, tabs, and form controls.
- CSS variables for color, spacing, typography, motion, and high-contrast modes.
- Keep marketing content in a CMS or Webflow until there is a measured reason to migrate it.

### 2.3 State management

The public expert portal exposes a small local state object in inline client logic. Observed state concepts include:

- `keyword`
- pagination page/limit
- total job count
- loaded job records
- expert-type filtering

This is sufficient for a public listing but is not evidence of a shared product state architecture. For the authenticated product, use:

- TanStack Query for server state, caching, invalidation, and polling.
- A small state machine (XState or a typed reducer) for interview/session state.
- React Hook Form plus Zod for forms and validation.
- URL state for filters, pagination, and shareable job views.

Avoid putting interview transcripts, media buffers, and authorization state into a global UI store.

## 3. Routing and page architecture

### 3.1 Observed public routes

The public navigation and sitemap expose these route families:

| Area | Routes observed |
|---|---|
| Core platform | `/`, `/realm`, `/cortex`, `/robotics`, `/research` |
| Experts and work | `/experts`, `/experts/opportunities`, `/referral-program`, `/creators`, `/government` |
| Benchmarks | `/benchmark/dual-arm-sim`, `/benchmark/mission-report`, `/benchmark/medical-index` |
| Candidate support | `/interview-prep`, plus role-specific interview-prep slugs |
| Company/content | `/careers`, `/community`, `/blog`, `/newsroom`, `/data-partnerships` |
| Utility/legal | `/sitemap`, `/legal`, `/legal/privacy-policy`, `/legal/cookie-notice` |

Public route fetches returned HTTP 200 pages with page-specific titles and Webflow markers. This indicates document-oriented delivery and shared page shells rather than one client router controlling all public pages.

### 3.2 Recommended route architecture

Use two deployable surfaces behind one domain:

```text
apps/
  web/                 # public SEO/content shell
  candidate/           # authenticated candidate product
  employer/            # recruiter/talent-vetting workspace
  api/                 # typed HTTP/WebSocket API
packages/
  ui/                  # accessible primitives and tokens
  contracts/           # Zod/OpenAPI/event schemas
  auth/                # session and permission helpers
  interview-engine/    # state machine and scoring contracts
  media/               # upload, recording, and playback abstractions
  analytics/           # privacy-safe product events
```

Recommended web route tree:

```text
app/
  (marketing)/
    page.tsx
    realm/page.tsx
    cortex/page.tsx
    robotics/page.tsx
    research/page.tsx
    experts/page.tsx
    interview-prep/page.tsx
    interview-prep/[slug]/page.tsx
    legal/[slug]/page.tsx
  (candidate)/
    apply/[jobId]/page.tsx
    onboarding/page.tsx
    onboarding/profile/page.tsx
    onboarding/consent/page.tsx
    interview/[sessionId]/page.tsx
    interview/[sessionId]/complete/page.tsx
    dashboard/page.tsx
  (employer)/
    jobs/page.tsx
    jobs/[jobId]/page.tsx
    candidates/[candidateId]/page.tsx
    reviews/[reviewId]/page.tsx
```

Shared shells:

1. `MarketingShell`: Webflow/CMS-compatible navigation, footer, consent, SEO metadata.
2. `CandidateShell`: authenticated navigation, progress indicator, support/status affordance.
3. `InterviewShell`: minimal distraction layout, permission state, timer, connectivity state, media controls, question panel, and recovery UI.
4. `EmployerShell`: role-based navigation, filters, audit/history panels, and review queues.

## 4. API and data patterns

### 4.1 Observed public request pattern

The expert listing page selects an API base by host:

```text
webflow.io host -> https://dev-api.micro1.ai/api/v1
production host -> https://prod-api.micro1.ai/api/v1
```

It posts to:

```text
POST /job/portal?page={page}&limit={limit}&keyword={keyword}
Content-Type: application/json

{
  "action": "get_all_jobs",
  "filters": {
    "type": ["EXPERT"]
  }
}
```

The page reads a total count and a data array, then slices the returned data to the requested limit. The endpoint and response fields are public observations; they are not a complete API specification.

### 4.2 Recommended API boundary

Use versioned, resource-oriented endpoints rather than a single action-dispatch endpoint for new product work:

```text
GET    /v1/jobs?type=expert&cursor=...
POST   /v1/applications
GET    /v1/applications/{id}
POST   /v1/onboarding-sessions
POST   /v1/interview-sessions
POST   /v1/interview-sessions/{id}/events
POST   /v1/interview-sessions/{id}/uploads
POST   /v1/interview-sessions/{id}/complete
GET    /v1/vetting-cases/{id}
POST   /v1/vetting-cases/{id}/decisions
```

Use OpenAPI for HTTP contracts and JSON Schema/TypeScript discriminated unions for realtime events.

### 4.3 Authentication

No public authenticated session, cookie value, token, or login flow was observed. Do not infer the provider. Recommended behavior:

- Use short-lived access tokens with rotating refresh tokens, or secure server-side sessions.
- Store refresh/session material in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
- Keep candidate and employer permissions separate, with explicit organization scoping.
- Require CSRF protection for cookie-authenticated mutations.
- Make every interview and vetting mutation idempotent with a client event ID.

### 4.4 Realtime and media/audio state

The public shell did not establish the authenticated interview transport. WebSocket shape collection was requested, but absence of a public authenticated session is not evidence that the product has no realtime channel.

Recommended interview transport:

- HTTPS for session creation, question configuration, uploads, and finalization.
- WebSocket or WebTransport for low-latency session events, presence, timer synchronization, and AI turn status.
- WebRTC only when live audio/video interaction is required; use a managed SFU rather than sending media through the application server.
- Resumable object-storage uploads for recordings and artifacts.

Model media state explicitly:

```text
permission: unknown | requesting | granted | denied
device: unavailable | available | selected | lost
capture: idle | starting | recording | paused | stopping | failed
transport: disconnected | connecting | connected | degraded | reconnecting
ai_turn: idle | thinking | speaking | interrupted | failed
upload: pending | uploading | paused | complete | failed
```

Never use a single `isRecording` boolean to represent these independent concerns.

## 5. Core product workflows

### 5.1 Candidate onboarding

**Observed public workflow copy:** the expert page describes a four-step flow:

1. Apply.
2. Take the AI interview.
3. Get onboarded.
4. Work on projects.

The same page states that micro1 uses structured, skill-based assessments and bases certification on demonstrated knowledge rather than background, location, or other proxies.

**Recommended implementation:**

1. Candidate opens a job or expert opportunity.
2. Candidate creates or links an account.
3. Candidate completes profile, eligibility, timezone, payout, consent, and identity requirements.
4. Candidate selects or is assigned an assessment track.
5. Candidate receives a resumable interview session.
6. Candidate completes the interview and receives a processing status.
7. Automated scoring creates a vetting case for human review when required.
8. Candidate receives certification, remediation, waitlist, or rejection with an auditable reason code.

Important UX requirements: save progress after every step, expose data-use consent before recording, support keyboard navigation, provide a recovery path after device permission failure, and avoid making a failed upload look like a completed interview.

### 5.2 AI interview interface

**Observed public evidence:** `/interview-prep` is a public content/index page with role-specific interview-prep slugs and copy describing an AI-powered practice interview with feedback. The public expert page refers to an AI interview with “Zara” in candidate certification copy. This does not expose the production interview runtime.

**Recommended interface hierarchy:**

```text
InterviewPage
  InterviewProvider
    PermissionGate
    InterviewHeader
      Progress
      Timer
      ConnectionStatus
    InterviewStage
      QuestionPanel
      ResponseComposer
        TextResponse
        AudioResponse
        VideoResponse
      AiTurnIndicator
    MediaPreview
    RecoveryBanner
    TranscriptPanel (optional, consent-gated)
    ExitConfirmDialog
```

**Session protocol:**

```text
session.created
question.presented
candidate.started_response
candidate.partial_transcript
candidate.response_submitted
ai.processing
ai.feedback_ready
media.upload_progress
connection.degraded
session.paused
session.resumed
session.completed
```

Persist the event log server-side and derive UI state from acknowledged events. This makes reconnects, support investigations, and scoring reproducible.

### 5.3 Talent vetting

The public shell exposes the concept of expert certification and structured skill-based assessments, but no public reviewer workspace or final decision API.

Recommended vetting pipeline:

```text
Application
  -> Eligibility checks
  -> Assessment assignment
  -> AI interview
  -> Automated signals
  -> Human review queue
  -> Decision
  -> Certification / remediation / rejection
  -> Project matching
```

Separate evidence from decisions:

- Raw answer/media references.
- Extracted transcript and model signals.
- Rubric-level scores with model/version.
- Human reviewer notes and overrides.
- Final decision, reason code, actor, and timestamp.

This supports appeals, model-version comparison, fairness audits, and deletion/retention policies.

## 6. Recommended database schema

PostgreSQL is the recommended system of record. Store media in object storage and retain only signed references and integrity metadata in PostgreSQL.

### Identity and tenancy

```sql
users (
  id uuid primary key,
  email citext unique not null,
  status text not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

organizations (
  id uuid primary key,
  name text not null,
  status text not null,
  created_at timestamptz not null
);

memberships (
  organization_id uuid references organizations(id),
  user_id uuid references users(id),
  role text not null,
  primary key (organization_id, user_id)
);

candidate_profiles (
  user_id uuid primary key references users(id),
  display_name text,
  timezone text,
  locale text,
  profile jsonb not null default '{}',
  consent_version text,
  consented_at timestamptz
);
```

### Jobs and applications

```sql
jobs (
  id uuid primary key,
  organization_id uuid references organizations(id),
  slug text unique not null,
  title text not null,
  category text not null,
  status text not null,
  requirements jsonb not null default '{}',
  published_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

applications (
  id uuid primary key,
  job_id uuid references jobs(id),
  candidate_id uuid references users(id),
  status text not null,
  source text,
  submitted_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  unique (job_id, candidate_id)
);
```

### Assessments and interviews

```sql
assessment_templates (
  id uuid primary key,
  version text not null,
  role_slug text not null,
  rubric jsonb not null,
  active boolean not null default false
);

interview_sessions (
  id uuid primary key,
  application_id uuid references applications(id),
  assessment_template_id uuid references assessment_templates(id),
  status text not null,
  transport text,
  started_at timestamptz,
  completed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null
);

interview_events (
  id uuid primary key,
  session_id uuid references interview_sessions(id),
  client_event_id text not null,
  sequence bigint not null,
  event_type text not null,
  payload jsonb not null,
  occurred_at timestamptz not null,
  acknowledged_at timestamptz,
  unique (session_id, client_event_id),
  unique (session_id, sequence)
);

responses (
  id uuid primary key,
  session_id uuid references interview_sessions(id),
  question_key text not null,
  response_type text not null,
  transcript text,
  artifact_id uuid,
  submitted_at timestamptz not null
);
```

### Media, scoring, and vetting

```sql
media_artifacts (
  id uuid primary key,
  owner_user_id uuid references users(id),
  storage_key text not null,
  media_type text not null,
  byte_size bigint,
  sha256 text,
  retention_until timestamptz,
  created_at timestamptz not null
);

score_runs (
  id uuid primary key,
  session_id uuid references interview_sessions(id),
  model_name text not null,
  model_version text not null,
  rubric_version text not null,
  status text not null,
  scores jsonb not null,
  created_at timestamptz not null
);

vetting_cases (
  id uuid primary key,
  application_id uuid references applications(id),
  status text not null,
  risk_flags jsonb not null default '[]',
  assigned_reviewer_id uuid references users(id),
  decision text,
  decision_reason_code text,
  decided_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

vetting_reviews (
  id uuid primary key,
  case_id uuid references vetting_cases(id),
  reviewer_id uuid references users(id),
  rubric_scores jsonb not null,
  notes text,
  created_at timestamptz not null
);
```

Add append-only `audit_events` for permission changes, score changes, reviewer actions, exports, deletions, and candidate-visible decisions.

## 7. Concrete improvements to build

### Priority 0: reliability and contracts

1. Replace action-dispatch listing calls with typed resource endpoints while preserving a compatibility adapter.
2. Generate OpenAPI and TypeScript contracts from one source.
3. Add cursor pagination, request IDs, timeout/retry policy, and structured error responses.
4. Remove or gate any `127.0.0.1:8080` production script references.
5. Add route-level observability with privacy-safe correlation IDs.

### Priority 1: candidate conversion and completion

1. Build a resumable onboarding wizard with explicit progress and saved drafts.
2. Add device permission preflight before an interview begins.
3. Add reconnect, pause/resume, upload retry, and “session state recovered” UX.
4. Persist an idempotent interview event log rather than relying on client booleans.
5. Provide clear candidate-visible outcomes and support escalation.

### Priority 2: vetting quality and governance

1. Version rubrics, prompts, models, and scoring policies.
2. Separate automated recommendations from human decisions.
3. Add reviewer queues, calibration samples, double-review rules, and appeal workflows.
4. Track fairness metrics by permitted, privacy-safe cohorts; do not use protected attributes for candidate ranking.
5. Enforce retention/deletion policies for recordings, transcripts, and derived features.

### Priority 3: platform modernization

1. Keep Webflow for marketing velocity, but introduce a shared token package for authenticated product surfaces.
2. Use TanStack Query, typed forms, and a session state machine.
3. Introduce contract tests against the API and browser tests for permission/network failure states.
4. Add performance budgets for the public shell and lazy-load animation/media dependencies.
5. Add accessibility checks for keyboard flow, reduced motion, captions/transcripts, and screen-reader status announcements.

## 8. Confidence and unresolved questions

### High confidence

- The public marketing frontend is Webflow-based.
- jQuery, GSAP, and ScrollTrigger are loaded publicly.
- The public route set and shared document-shell model.
- The expert listing request shape and production API base candidate.
- Public copy describing apply -> AI interview -> onboarding -> work.

### Medium confidence

- The expert portal uses a small inline state object and custom DOM rendering.
- The production frontend has separate candidate/job behavior beyond the marketing shell.
- The `/experts/opportunities` API response contains `total` and `data` fields.

### Unknown without authenticated access

- Authentication provider and token/session implementation.
- Exact candidate onboarding form schema and identity checks.
- AI interview transport, WebRTC usage, audio codec, streaming transcription, and interruption semantics.
- Production route/component tree inside the authenticated candidate and employer applications.
- Scoring model providers, rubric internals, reviewer permissions, and persistence details.
- Whether any observed WebSocket-like infrastructure is used by the product or only by third-party/public-page services.

These unknowns should be validated with a test account or a locally owned implementation, not inferred from proprietary bundles or unauthenticated public-page absence.
