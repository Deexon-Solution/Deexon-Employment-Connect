# DX Connect design reference

These files are the approved design from the DX Connect design canvas. They are the source of truth for every page.

| File | What it shows |
|---|---|
| `boards/Main.dc.html` | Landing page, desktop (header, hero, 01/02/03 stacked panels, latest jobs, cities, safety band, call to action, footer) |
| `boards/MainPhone.dc.html` | The landing page at 390px (it imports `Main.dc.html`; the phone rules are the `@container pg (max-width: …)` blocks in Main) |
| `boards/FindJobs.dc.html` | Find jobs for a signed-in job seeker, with the job detail side panel |
| `boards/FindJobsPhone.dc.html`, `boards/JobSheetPhone.dc.html` | Find jobs and the job detail bottom sheet at 390px |
| `boards/Components.dc.html` | UI kit sheet 1: colours, type, buttons, fields, choices, tabs, chips, status, icons |
| `boards/EmployerSetup.dc.html`, `EmployerDashboard.dc.html` (+ `EmployerDashboardPhone`), `EmployerJobs.dc.html`, `PostJob.dc.html`, `Applicants.dc.html` (+ `ApplicantSheetPhone`) | Employer screens: business setup, dashboard, my jobs, post a job (accommodation step with the live card preview), applicants with the applicant panel open |
| `boards/Patterns.dc.html` | UI kit sheet 2: headers, section openers, job card, detail panel and sheet, feedback, dialog, table, steps, footer |

How to read them: each file is HTML with inline styles. Values in `style="…"` are exact (colours, sizes, spacing).
`{{ name }}`, `<sc-for>` and `<sc-if>` are template placeholders: the data they show is in the `<script>` block at
the bottom. `/_blob/…` image addresses are canvas uploads; the real files are in `frontend/public/brand/` (logo) and
`docs/design/train-gray.jpg` (placeholder photo, licence unknown, do not ship it).

Rules: build with the components in `frontend/src/components/ui`; never copy this HTML into the app as it is.
