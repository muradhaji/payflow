# 011 — Design system and layout

**Status:** done · **Goal:** G3 · **Affects:** web (theme, app shell, shared components, styling setup) · **Stories:** changes [US-PREF-02](../product/preferences.md#us-pref-02-choose-light-or-dark-theme); fixes [preferences known bugs](../product/preferences.md#known-bugs)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **The look is Mantine's default, adjusted page by page.** The theme sets only breakpoints and the pointer cursor. Colors are picked in each component: 55 `themedColor(light, dark)` calls choose pairs like `'blue'`/`'blue.4'` or `'gray.9'`/`'dark.0'` by hand, so the same role (a page background, a muted text) can get different shades in different places.
- **Three ways to style.** Mantine props, 5 CSS modules and Tailwind (installed for about 6 class names) are mixed, plus a few inline `style` objects.
- **No layout shell.** Every page builds its own header row and spacing; there is no shared navigation. Moving between payments views goes through the dashboard tiles.
- **Known bugs** in [preferences](../product/preferences.md#known-bugs): the "THEME" label is always English, the page always declares `lang="az"`, and amounts are formatted two different ways.
- The page redesigns (013+ on the [roadmap](../roadmap.md)) need one shared foundation first, so each page spec only arranges content.

## What
- **A design direction, agreed before code** (Murad, 2026-12-08): Claude builds a clickable mockup (a private claude.ai artifact page) with the shell, the dashboard, a payments list, the installment details, the add form and the login page, in light and dark. Murad reviews it; the decisions are recorded in [The approved design](#the-approved-design) before T2 starts.
- **Design tokens in one place:** colors (a primary ramp and semantic roles such as page, surface, border, text, muted text, success, danger, warning), font families and sizes, spacing, radius and shadows, defined in the Mantine theme. Light and dark values live in the theme, not in components. `useThemeColors` and every `themedColor` call are removed.
- **One styling system** (Murad, 2026-12-08): the Mantine theme, Mantine props and CSS modules. Tailwind, its config and its PostCSS setup are removed.
- **An app shell** with the navigation chosen in the mockup: a top header on desktop and a floating bar at the bottom on phones. It holds the account menu (also when logged out, with language and theme), works from 360 px phones to wide screens, and every page renders inside it.
- **Shared components** for what pages repeat today: page header, empty state, amount (one money format, per language), and the card and list patterns the mockup settles on. The payment status (**Overdue**, **Due now**) is text in the payment row in the mockup and comes with the payments page (013+).
- **Theme follows the device** (Murad, 2026-12-08): on a first visit the app is light or dark as the device is set. The theme control gets three choices, **Auto**, **Light** and **Dark**, remembered in this browser as today.
- **Fixed on the way:** the "THEME" label is translated, `<html lang>` follows the chosen language, and every amount uses the shared format.

**Not included:** redesigning each page's content and flows (one spec each from 013); the account currency ([012](012-currency.md)); new features; the mobile app; a Figma file; the language switcher behavior Murad will describe separately; web tests beyond the manual checks; changes to the API.

## Done when
1. Murad has approved the mockup, and its decisions are written in [The approved design](#the-approved-design).
2. `grep -rn "themedColor\|useThemeColors" apps/web/src` finds nothing; components take colors from theme tokens only.
3. `tailwindcss` is gone from `apps/web/package.json`, and no `@tailwind` directive or Tailwind class name is left.
4. Every page renders inside the app shell, and the shell works at 360 px, 768 px and 1280 px wide in both themes, with no sideways scrolling (manual check).
5. On a first visit the theme follows the device's setting; **Auto**, **Light** and **Dark** work and are remembered after a reload (manual check).
6. Every amount in the app uses the shared format for the current language; the "THEME" label is translated; `<html lang>` is `az` or `en` as chosen (manual check).
7. Nothing else changes in behavior: the [smoke test](../smoke-test.md) passes on production.

## How
- **Decision 1 — mockup first** (Murad, 2026-12-08). The mockup is an HTML page published as a private artifact, using the same fonts and Mantine-like components, so what Murad approves is close to what ships. The design work in Figma was dropped earlier, so the artifact is the source of truth for the design. It is private to Murad, and the implementation reads it directly, so no screenshots are kept in the repo.
- **Decision 2 — navigation** (Murad, 2026-12-12): desktop has a top header with **Dashboard**, **Payments**, **Add** and the account button; phones have a floating bottom bar with the same four. The sidebar from the first mockup was dropped.
- **Decision 3 — Mantine only** (Murad, 2026-12-08). Tailwind is used in about 6 places, all of which Mantine props or a CSS module can do. One system means one place to look for a style.
- **Decision 4 — theme follows the device** (Murad, 2026-12-08). Mantine's color scheme manager supports `auto`; the stored key stays `my-app-color-scheme`, so a user's saved choice is kept. The browser's address bar color follows the resolved theme, as today.
- **Tokens:** a custom primary color ramp in `createTheme`, and semantic CSS variables (`--pf-…`) for roles such as page, surface, border, text and muted text, with light and dark values set through Mantine's `cssVariablesResolver`. Components use the roles, never raw shades, so a later color change is one edit. Mantine's own `light-dark()` handling covers the rest.
- **Shell:** `Layout` with a header, the page, the footer and, on phones, a floating bottom bar. Mantine's `AppShell` was planned, but in the approved design the header scrolls with the page and nothing collapses, so plain CSS modules are simpler. **Dashboard** opens `/payments` and **Payments** opens this month's payments, as in the mockup, until the filter pages become tabs (013+).
- **Amounts:** one `formatAmount` helper on `Intl.NumberFormat` with the current language and exactly 2 decimals, wrapped by an `Amount` component; the look is `2,419.93 ₼` in English and `2 419,93 ₼` in Azerbaijani. It takes the currency as a parameter (always AZN in this spec), so 012 only has to pass another one. Money values themselves stay as today ([spec 006](006-dates-and-money.md)).
- **Order of work:** tokens and theme first (T2), then Tailwind out (T3), then the shell (T4), shared components (T5) and the theme control and bug fixes (T6). Each step leaves every page working; pages keep their current content and are only moved onto the new pieces.
- **Rollback:** web only; each task is its own pull request. Promote the previous Vercel deployment and revert the merge.

## The approved design
Murad approved the direction called **Cobalt** (2026-12-12). Every page is in the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p) (private to Murad), on the canvas pages "Cobalt, desktop", "Cobalt, phone" and "Cobalt, dark". The sample data is invented.

**The mockup is the source of truth for the design** (Murad, 2026-12-12): colors, type, spacing, layout and how each screen looks. Murad can change it at any time, so its values are not copied here, and every task that builds UI reads the current mockup first. If it changed something that is already built, that is raised with Murad and becomes a task. This spec and the page specs decide scope and behavior: what is built when, and what is kept, dropped or added.

**Look:** one bold blue panel per page for the main number, soft rounded panels without borders or shadows for everything else, pill-shaped buttons, large tight headings.

**Font:** Onest, because it has every Azerbaijani letter and the `₼` sign, which several popular fonts lack (checked). A change of font has to pass the same check.

### What the page specs (013+) build
This spec builds only the tokens, shell, shared components and theme control. The rest of the design is listed here so that nothing is lost or added by accident.

**Keep from today's app** (Murad, 2026-12-12):
- Changing each month's amount, and its date within the same month, in Add and Edit, with the check that the sum equals the total. In Edit, the start date and the paid months stay locked.
- The paid date on every paid payment.
- Selecting in one click: on the page, per installment, and in both lists on the details page. Cards use a **Select all** text button, shown from two payments up, instead of a checkbox in the header.
- Language and theme without logging in.
- Each filter's amount and percentage on the dashboard; payments per month by year; the month picker; the footer.
- Form errors, loading states, success and error messages, and the session-expired message. They are not all drawn in the mockup.

**Drop from today's app** (Murad, 2026-12-12): the monthly amount ("12x 199.99 ₼") on cards and the details page, and the **Created** and **Updated** times on the details page.

**New or changed** (Murad, 2026-12-12):
1. **Mark as paid** and **Mark as unpaid** replace **COMPLETE** and **CANCEL**: PayFlow does not move money, and "Cancel" already closes forms and dialogs.
2. The purchase is always called an **installment**, and one month of it a **payment**; "debt" goes away.
3. A dashboard for a user with no installments: one message and one button.
4. A payment blocked by the in-order rule ([spec 007](007-ordered-payments.md)) has no checkbox and names the month to mark first, with a link to it.
5. **Undo** in the message after marking payments.
6. Finished installments leave the dashboard list and get their own group in **All**.
7. The five filter pages become tabs on one **Payments** page. The dashboard leads with the amount left to pay, and **Due now** lists overdue and this month's payments with one button for all of them.
8. The installment's first letter stands in for an icon; the app stores no icons.

The Azerbaijani texts for the new wording still need Murad's check, in the spec that adds them.

## Tasks
- [x] T1 Design: a clickable mockup artifact with the proposed tokens and amount format. Stop for Murad's review; record his decisions. (The first version looked dated to Murad; of three new directions, the one called Cobalt was then drawn for every page. See [The approved design](#the-approved-design).)
- [x] T2 Web: theme tokens (primary ramp, semantic roles, type, spacing, radius) in the Mantine theme; replace every `themedColor` call and remove `useThemeColors`. Visual check of every page in both themes.
- [x] T3 Web: remove Tailwind (classes, `@tailwind` directives, config, PostCSS setup, dependency).
- [x] T4 Web: the app shell with the chosen navigation, responsive from 360 px; every page inside it. Manual check at 360, 768 and 1280 px.
- [x] T5 Web: shared components (page header, empty state, `Amount`, card and list patterns); pages switched to them with their content unchanged. Status badges moved to the page specs: the mockup has none, it writes **Overdue** and **Due now** as text in the payment row, which is new content.
- [x] T6 Web: theme control with **Auto**, **Light** and **Dark** (default Auto); translated "THEME" label (done in T4, with the new account menu); `<html lang>` follows the language. Manual check.
- [x] T7 Update the feature files in `product/` (US-PREF-02, known bugs, screens), [`architecture.md`](../architecture.md) (web stack and styling) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The mockup came before any code, so the first direction was replaced by changing a page, not the app.
- Small steps kept every page working: tokens, then Tailwind out, then the shell, then the shared components, each in its own pull request.
- Sharing one page between the four payments views removed about 480 lines overall, and makes the planned tabs easier.

**Changed on purpose**
- The mockup is the source of truth for the design (Murad, 2026-12-12), so the spec holds no copied values and the repo no screenshots.
- The shell is plain CSS modules instead of Mantine's `AppShell`.
- Status badges were left out: the mockup shows the status as text in the payment row, which comes with the payments page.

**Surprises**
- Removing Tailwind also removed its CSS reset, which turned the logo and the dashboard cards into blue links until a small link rule replaced it.
- The order of the stylesheets decides whether the app's classes or Mantine's win, so Mantine's are imported before the app.
- The development database could not be reached from the network used for this work, so the local checks ran against a fake API with made-up data. The smoke test on production was the first run of the whole flow against the real API.

**Next time**
- Fix the access to the development database before the next spec that changes the API.
- Next on the roadmap: [012](012-currency.md) (currency).
