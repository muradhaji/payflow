# 011 — Design system and layout

**Status:** draft · **Goal:** G3 · **Affects:** web (theme, app shell, shared components, styling setup) · **Stories:** changes [US-PREF-02](../product/preferences.md#us-pref-02-choose-light-or-dark-theme); fixes [preferences known bugs](../product/preferences.md#known-bugs)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **The look is Mantine's default, adjusted page by page.** The theme sets only breakpoints and the pointer cursor. Colors are picked in each component: 55 `themedColor(light, dark)` calls choose pairs like `'blue'`/`'blue.4'` or `'gray.9'`/`'dark.0'` by hand, so the same role (a page background, a muted text) can get different shades in different places.
- **Three ways to style.** Mantine props, 5 CSS modules and Tailwind (installed for about 6 class names) are mixed, plus a few inline `style` objects.
- **No layout shell.** Every page builds its own header row and spacing; there is no shared navigation. Moving between payments views goes through the dashboard tiles.
- **Known bugs** in [preferences](../product/preferences.md#known-bugs): the "THEME" label is always English, the page always declares `lang="az"`, and amounts are formatted two different ways.
- The page redesigns (012+ on the [roadmap](../roadmap.md)) need one shared foundation first, so each page spec only arranges content.

## What
- **A design direction, agreed before code** (Murad, 2026-12-08): Claude builds a clickable mockup (a private claude.ai artifact page) with the shell, the dashboard, a payments list, the installment details, the add form and the login page, in light and dark. Murad reviews it; the decisions (navigation, colors, type, amount format) are recorded in this spec before T2 starts.
- **Design tokens in one place:** colors (a primary ramp and semantic roles such as page, surface, border, text, muted text, success, danger, warning), font families and sizes, spacing, radius and shadows, defined in the Mantine theme. Light and dark values live in the theme, not in components. `useThemeColors` and every `themedColor` call are removed.
- **One styling system** (Murad, 2026-12-08): the Mantine theme, Mantine props and CSS modules. Tailwind, its config and its PostCSS setup are removed.
- **An app shell** with the navigation chosen in the mockup (Murad decides there between a desktop sidebar with a phone bottom bar, and a restyled top header). It holds the user menu, works from 360 px phones to wide screens, and every page renders inside it.
- **Shared components** for what pages repeat today: page header, empty state, amount (one money format, per language), status badges (paid, unpaid, overdue), and the card and list patterns the mockup settles on.
- **Theme follows the device** (Murad, 2026-12-08): on a first visit the app is light or dark as the device is set. The theme control gets three choices, **Auto**, **Light** and **Dark**, remembered in this browser as today.
- **Fixed on the way:** the "THEME" label is translated, `<html lang>` follows the chosen language, and every amount uses the shared format.

**Not included:** redesigning each page's content and flows (one spec each from 012); new features; the mobile app; a Figma file; the language switcher behavior Murad will describe separately; web tests beyond the manual checks; changes to the API.

## Done when
1. Murad has approved the mockup, and its decisions are written in How below (navigation, colors, type, amount format).
2. `grep -rn "themedColor\|useThemeColors" apps/web/src` finds nothing; components take colors from theme tokens only.
3. `tailwindcss` is gone from `apps/web/package.json`, and no `@tailwind` directive or Tailwind class name is left.
4. Every page renders inside the app shell, and the shell works at 360 px, 768 px and 1280 px wide in both themes, with no sideways scrolling (manual check).
5. On a first visit the theme follows the device's setting; **Auto**, **Light** and **Dark** work and are remembered after a reload (manual check).
6. Every amount in the app uses the shared format for the current language; the "THEME" label is translated; `<html lang>` is `az` or `en` as chosen (manual check).
7. Nothing else changes in behavior: the [smoke test](../smoke-test.md) passes on production.

## How
- **Decision 1 — mockup first** (Murad, 2026-12-08). The mockup is an HTML page published as a private artifact, using the same fonts and Mantine-like components, so what Murad approves is close to what ships. It shows both navigation options side by side (Decision 2 is taken there) and a light/dark toggle. The design work in Figma was dropped earlier, so the artifact is the design reference; screenshots of the approved version are linked from this spec.
- **Decision 2 — navigation:** chosen by Murad from the mockup (T1).
- **Decision 3 — Mantine only** (Murad, 2026-12-08). Tailwind is used in about 6 places, all of which Mantine props or a CSS module can do. One system means one place to look for a style.
- **Decision 4 — theme follows the device** (Murad, 2026-12-08). Mantine's color scheme manager supports `auto`; the stored key stays `my-app-color-scheme`, so a user's saved choice is kept. The browser's address bar color follows the resolved theme, as today.
- **Tokens:** a custom primary color ramp in `createTheme`, and semantic CSS variables (`--pf-…`) for roles such as page, surface, border, text and muted text, with light and dark values set through Mantine's `cssVariablesResolver`. Components use the roles, never raw shades, so a later color change is one edit. Mantine's own `light-dark()` handling covers the rest.
- **Shell:** Mantine `AppShell` (header, navbar and footer areas, collapsing on small screens), replacing the hand-made `Layout` and `Header`.
- **Amounts:** one `formatAmount` helper on `Intl.NumberFormat` with the current language and exactly 2 decimals, wrapped by an `Amount` component; the exact look (e.g. symbol before or after, grouping) is decided in the mockup. Money values themselves stay as today ([spec 006](006-dates-and-money.md)).
- **Order of work:** tokens and theme first (T2), then Tailwind out (T3), then the shell (T4), shared components (T5) and the theme control and bug fixes (T6). Each step leaves every page working; pages keep their current content and are only moved onto the new pieces.
- **Rollback:** web only; each task is its own pull request. Promote the previous Vercel deployment and revert the merge.

## Tasks
- [ ] T1 Design: a clickable mockup artifact (shell with both navigation options, dashboard, payments list, installment details, add form, login; light and dark) with the proposed tokens and amount format. Stop for Murad's review; record his decisions in How.
- [ ] T2 Web: theme tokens (primary ramp, semantic roles, type, spacing, radius) in the Mantine theme; replace every `themedColor` call and remove `useThemeColors`. Visual check of every page in both themes.
- [ ] T3 Web: remove Tailwind (classes, `@tailwind` directives, config, PostCSS setup, dependency).
- [ ] T4 Web: the app shell with the chosen navigation, responsive from 360 px; every page inside it. Manual check at 360, 768 and 1280 px.
- [ ] T5 Web: shared components (page header, empty state, `Amount`, status badges, card and list patterns); pages switched to them with their content unchanged.
- [ ] T6 Web: theme control with **Auto**, **Light** and **Dark** (default Auto); translated "THEME" label; `<html lang>` follows the language. Manual check.
- [ ] T7 Update the feature files in `product/` (US-PREF-02, known bugs, screens), [`architecture.md`](../architecture.md) (web stack and styling) and `roadmap.md`; run the smoke test; set status to `done`.
