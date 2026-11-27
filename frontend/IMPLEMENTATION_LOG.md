# Deexon Frontend Implementation Log

This file is updated whenever frontend implementation work is completed. It records the current MVP behavior, architectural decisions, validation, and known gaps.

## 2026-11-14 — Seeker experience foundation

### Added
- Typed seeker domain models for profiles, employers, vacancies, accommodation, applications, interviews, offers, placements, reviews, notifications, and preferences.
- Zod schemas for accommodation, seeker profiles, and reviews.
- Shared application status transition rules with `canTransition`.
- Nigerian mock data for vacancies, employers, skills, applications, offers, placements, reviews, notifications, and preferences.
- Promise-based seeker service layer with simulated latency and business rules.
- Guarded responsive seeker shell with mobile navigation, role switching, sign-out, notification count, and theme controls.
- Public and authenticated vacancy discovery routes.
- Match scoring based on category, location, skills, accommodation, and open/closed state.
- Dashboard, applications, application detail, offers, reviews, notifications, profile, and notification settings screens.
- Draft safety, help, contact, terms, and privacy content.

### Validation
- `npm.cmd run lint` passes with non-blocking Next.js navigation warnings.
- `npm.cmd run build` passes.

### Remaining work
- Expand vacancy filters, URL chips, and load-more behavior.

## 2026-11-14 — Vacancy actions and profile documents

### Added
- Vacancy detail report modal with reason selection and notification feedback.
- Apply confirmation modal showing the current seeker profile and CV before submission.
- Apply service integration from vacancy detail pages with clear error feedback.
- Save action feedback on public and authenticated vacancy details.
- Saved vacancies route at `/seeker/saved`.
- Mock document upload with file type and 5 MB size validation, upload progress state, and failed validation feedback.
- Replaced direct internal navigation assignments with Next router navigation in vacancy discovery.

### Validation
- `npm.cmd run lint` passes without warnings.
- `npm.cmd run build` passes.

## 2026-11-14 — Saved vacancies and upload validation

### Added
- Added the guarded `/seeker/saved` route with loading, empty, and error states.
- Added mock document upload controls to the profile page.
- Added file extension and 5 MB size checks with an explicit failed-upload message.
- Added simulated upload progress and saved document state.

### Validation
- `npm.cmd run lint` passes.
- `npm.cmd run build` passes with 29 generated routes.

### Follow-up
- Added focus management for account-menu arrow-key navigation so focus moves to the active menu link and returns to the avatar button on Escape.

## 2026-11-14 — Full seeker profile editor

### Changed
- Kept `AccountMenu` in the seeker shell top bar beside notifications and the theme toggle.
- Replaced the temporary profile card with the full seeker profile workflow.
- Added collapsible About, Skills, Preferred categories, Education and experience, Accommodation needs, Available from, and Documents sections.
- Added draft autosave feedback for profile edits.
- Added shared-skill search with an eight-skill limit.
- Added accommodation sharing and maximum-distance controls.
- Added document upload validation, simulated progress, file-size display, and failed-upload feedback.
- Preserved the privacy note explaining when accommodation and availability are visible.

### Validation
- `npm.cmd run lint` passes.
- `npm.cmd run build` passes with 29 generated routes.

## 2026-11-14 — Signed-in state and shared account menu

### Added
- Added `src/components/layout/account-menu.tsx` for signed-out and signed-in states.
- Added accessible account dropdown behavior with outside-click close, Escape close, active menu focus, role badge, verification badge, dashboard/profile links, role switching, theme controls, and sign-out.
- Integrated `AccountMenu` into the public header and seeker shell.
- Added a neutral session-restoration placeholder to prevent signed-in header flashing.
- Added mock `emailVerified` state, verification action, and sign-in/sign-out/verification toasts with `aria-live`.
- Redirected authenticated visitors away from `/sign-in` and `/sign-up`.
- Updated `/verify-email` to complete the mock verification state.
- Added the minimal guarded seeker profile card.
- Updated the seeker dashboard with a first-name welcome and active-role badge.

### Validation
- `npm.cmd run lint` passes.
- `npm.cmd run build` passes with 29 generated routes.

## 2026-11-27 — F5.1 landing placeholder and public shell

- Kept the single landing message, corrected the project name and type scale, and made the public theme control and navigation accessible at phone and desktop widths.
- Lint and production build passed (29/29 pages). Chromium checks covered both themes, keyboard navigation, remembered preferences, public destinations and widths from 320px to 1440px.
- [Review findings, before/after screenshots and reproduction steps](../docs/reviews/F5.1/README.md).
