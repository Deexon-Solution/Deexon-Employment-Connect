# F5.1 — Landing page and public navigation

**Base:** `feature/web-app`, by Team Lead direction. The original review used `1d782eb`; the PR was then updated to include `fd67b16`. `dev` (`75aac10`) contains only the README.

## Screenshots

The revised brief replaces the placeholder with a public job-search landing page. Visitors can search by keyword, select a city on the Nigeria map, browse by field, or find roles that provide accommodation. Each path opens the existing vacancy browser. Account creation and safety guidance use the existing public routes.

| View | Previous placeholder | New landing page |
| --- | --- | --- |
| Desktop, light | [Before](after/desktop-light.png) | [After](landing/desktop-light.png) |
| Desktop, dark | [Before](after/desktop-dark.png) | [After](landing/desktop-dark.png) |
| Phone, light | [Before](after/phone-light.png) | [After](landing/phone-light.png) |
| Phone, dark | [Before](after/phone-dark.png) | [After](landing/phone-dark.png) |

**How to verify:** From `frontend`, run `npm run lint`, `npm run build`, `npm run typecheck`, then `npm start`. Open `/` and search for `support`; the results include Customer Support Associate. Open a city, a field or Jobs with accommodation and check the active filter. Open Create an account and Read safety tips. Use Tab and Enter to follow a map pin, and try the phone menu with Escape. Production Chromium checks cover light and dark mode at widths from 320px to 1440px.

The sections below record the earlier placeholder-only review.

## Historical placeholder screenshots

Captured from production builds of `/` in Chromium with fonts loaded. **Before** shows the original baseline (`1d782eb`); **After** shows F5.1 with `fd67b16` integrated, including its single theme icon. Clean browser contexts used the System preference with the indicated OS color scheme.

| View | Before | After |
| --- | --- | --- |
| Desktop · 1440 × 900 · light | [Before](before/desktop-light.png) | [After](after/desktop-light.png) |
| Desktop · 1440 × 900 · dark | [Before](before/desktop-dark.png) | [After](after/desktop-dark.png) |
| Phone · 360 × 800 · light | [Before](before/phone-light.png) | [After](after/phone-light.png) · [menu open](after/menu-light.png) |
| Phone · 360 × 800 · dark | [Before](before/phone-dark.png) | [After](after/phone-dark.png) · [menu open](after/menu-dark.png) |

## Findings and fixes

| Where | Finding | Fix |
| --- | --- | --- |
| `/` | The placeholder was an ordinary paragraph near the top of a largely empty screen, with no page heading. The browser title used the singular project name. | Centered the original sentence as the only heading, with a decorative accent rule. The Syne 800 page title scales from 28px to 40px, stays within two lines down to 320px, and the browser title uses the full name. |
| Header | The home link said only “Deexon”. Primary links and account actions did not meet the navigation type scale. | Displayed the full project name and used Inter 600, 13px, uppercase with 0.08em tracking for navigation and auth links. |
| Header theme | Signed-out desktop had no theme control. When first added, the select could display Light after reloading a dark page. | Reused the three-option theme selector at both widths and mounted it on the client so the option reflects the remembered preference. |
| Mobile navigation | Escape did not dismiss the menu. Its trigger had no relationship to the panel, and the primary links had small targets. | One labeled navigation serves both layouts, with a 44px trigger, `aria-controls`, expanded state, 44px links, and Escape returning focus to the trigger. Tab can leave the disclosure normally. |
| Account controls | Sign in and Sign up each nested a button inside a link, duplicating tab stops. The account's global Escape handler could move focus even when closed; arrow handling was attached to the trigger rather than the focused links. | Each auth action is one link. The signed-in account disclosure scopes Escape to the open panel, supports Tab and arrow navigation, and closes on focus leaving or outside click. |
| Footer | Links had 20px-high targets and no labeled navigation landmark. The safety sentence rendered at 14px on phones. | Grouped links in a labeled navigation with 44px targets and a phone grid. The existing safety sentence is 16px Inter and wraps beside a decorative shield. |

## Verification after integrating `fd67b16`

- `npm run lint`, `npm run typecheck`, and `npm run build` passed; the build generated 31/31 pages.
- Chromium verified the updated browser title and description alongside the original placeholder and footer notice. The heading measured 40px at 1440px and 28px at 360px. No horizontal overflow at the eight widths listed below, including with the phone menu open.
- Verified one Tab stop per auth link, all three theme choices after reload, and the phone menu's keyboard controls. After navigating to Help, the menu button still controlled a unique panel on the active page.
- Signed in with the dual-role mock account and verified dashboard/profile links, arrow keys, nested Escape and focus return, dismissal on outside click or Tab out, switching to the employer dashboard, and signing out.

## Original F5.1 verification (`1d782eb` baseline)

| Evidence | Result |
| --- | --- |
| `npm run lint` in `frontend` | **Pass** — no warnings or errors. |
| `npm run build` in `frontend` | **Pass** — TypeScript passed; 29/29 static pages generated. Next reported the same environment warning as the baseline about ignoring a lockfile outside the repository. |
| Desktop and phone, both themes | **Pass** — no horizontal scrolling at 320, 360, 390, 768, 1023, 1024, 1280 or 1440px. The mobile menu was also checked open. |
| Text contrast on signed-out `/` | **Pass** — lowest measured resting text contrast: 8.82:1 light and 7.54:1 dark, including expanded phone navigation. Baseline text contrast and horizontal fit at 360px were already correct. |
| Keyboard and theme | **Pass** — checked visible focus along the full tab path; Enter/Space, Escape and focus return on phone; signed-in account links, arrows and nested Escape; Light/Dark/System selection and reload. |
| Content and destinations | **Pass** — all five footer destinations and all five header destinations opened in both themes. The footer links, exact safety sentence and placeholder copy were already correct. |

**Shared-file changes (§5.6):** None. The existing tokens, fonts and UI kit were sufficient. `components/layout/account-menu.tsx` is reused in the seeker shell; its existing signed-in behavior was exercised on the public header.

**Proposed, not built:** None.

## How to repeat

From `frontend`, run `npm ci`, `npm run lint`, `npm run build`, then `npm start`. Open `/` at the two screenshot sizes. Tab through the header and footer, open and dismiss the phone navigation, follow each link, and reload after selecting each theme. With the mock dual-role account signed in, return to `/` and check that Escape closes the account before the outer navigation.
