# F5.1 — Landing page and public navigation

**Base:** `feature/web-app` (`1d782eb`), by Team Lead direction. `dev` (`75aac10`) contains only the README. The pull request targets `feature/web-app` while L0.1 is open.

## Screenshots

Captured from production builds of `/` in Chromium with fonts loaded. The before set was captured before editing. Clean browser contexts used the System preference with the indicated OS color scheme.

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

## Verification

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
