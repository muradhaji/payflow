# 018 — Browser tests

**Status:** done · **Goal:** G3 · **Affects:** web, CI · **Stories:** none change

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **The web app has no automated tests.** Every check so far was made by hand: by Claude in a local browser, or by Murad with the 14 steps of the [smoke test](../smoke-test.md) after every spec. Those checks are gone once they are done; nothing stops a later change from breaking what works today.
- **Bugs reached production this way:** the selected language and theme were unreadable in dark mode from [011/T4](011-design-system.md#tasks) until [spec 012](012-currency.md), and an amount like `262.50`, saved with Enter, was refused until [spec 016](016-installment-form.md).
- The API has contract tests since [spec 003](003-api-contract-tests.md), but they don't see the pages.

## What
- **A browser runs the app on every pull request** that affects the web app, the API or the shared library: the built web app and the real API, with the test database. A failing test blocks the merge, like every other check.
- **What it covers**, each in a computer's and a phone's size:
  1. Sign up with its field errors, a taken username, log in with a wrong and the right password, log out, an ended session, the pages a logged-in user is sent away from, delete the account.
  2. The first page of the dashboard, the amounts on it, **Due now** with **Undo**, the cards leading to their tabs.
  3. Add an installment, a wrong sum, an amount with a trailing zero, edit with paid months locked, fewer months than paid, delete.
  4. The five tabs, the month in the address, selecting, **Mark as paid**, **Undo**, **Mark as unpaid**, a blocked payment and its link, **Finished**.
  5. Language, theme with **Auto**, and the currency with its dialog, each also after a reload.
- **Every page is checked for readable colors, labels and other accessibility rules** in light and dark, and for sideways scrolling on a phone. The first of these would have caught the dark mode bug.
- **When a test fails in CI**, its trace (every step with a picture) is kept for 7 days on the run's page.
- **The smoke test shrinks** to a short look at production after a release, because the tests do the long one: open the site, log in, look at the dashboard, mark a payment and undo it, log out.

**Not included:** tests against production; Safari and Firefox; comparing screenshots pixel by pixel; unit tests of single components; testing the Azerbaijani wording (only that the language changes).

## Done when
1. `npx nx e2e @payflow/web-e2e` runs all tests on a developer's machine, and passes 3 times in a row.
2. The same runs in CI in its own job, `ci-ok` waits for it, and the whole CI takes at most 5 minutes.
3. Each of these, put back on purpose in a test pull request, makes CI fail: the white label in dark mode, and `262.50` refused.
4. A pull request that changes only `docs/` does not run the browser tests.
5. After a run, no account made by the tests is left in the test database, unless the run was stopped halfway.
6. The tests can't run against any database other than `payflow-test`.

## How
- **Playwright**, in a new project `apps/web-e2e`. It drives a real Chromium, waits for the page by itself and records traces. Cypress is the known alternative; it is slower and has no real phone emulation. The browser is about 100 MB, downloaded once per machine and cached in CI.
- **Tried out before writing this** (2026-12-12): a flow from sign-up over adding an installment with 262.50 to **Undo** and deleting the account, 7 times each on a computer and a phone size, passed 14 of 14 in 55 seconds.
- **Real API, real database:** the tests start the built API and the built web app themselves. A faked API would be faster, but most bugs so far were between the two.
- **The test database is the one of the API tests**, with the same secret (`MONGO_URI_TEST`) and the same guard: the start script stops unless the database is `payflow-test`.
- **Every test makes its own account** and deletes it at the end, so tests don't depend on each other and can run side by side.
- **The sign-up limit** (10 per address in 15 minutes) would stop the suite. Each test sends its own invented address in `X-Forwarded-For`, which the API reads as it does behind Vercel ([spec 009](009-cookie-auth.md)). So no limit is switched off for tests. Checked in the trial.
- **Dates:** the data is built from today's date, as in the API tests, so nothing breaks when the month changes.
- **Finding elements** by role and label, as a screen reader does, not by class names. A test then also fails when a label goes missing.
- **Accessibility rules** come from axe (`@axe-core/playwright`).
- **CI:** a fourth job, `browser`, beside `quality`, `build` and `test`, with `nx affected`. It is the second job that gets the database secret. Pull requests from forks don't get it, as today.
- **Unstable tests:** one retry in CI. A test that needs it is reported and gets fixed, not ignored.
- **Rollback:** remove the job from `ci-ok`; nothing in the apps depends on the tests.

## Tasks
- [x] T1 The project `apps/web-e2e`: start script with the database guard, accounts per test, the flows of sign-up, login and adding an installment; the CI job and `ci-ok`.
- [x] T2 The rest of the flows: edit and delete, dashboard, **Payments** tabs, language, theme and currency.
- [x] T3 Accessibility rules and sideways scrolling on every page, in both themes; fix what they find, or list it here if it is large. Prove that the two old bugs would fail CI.
- [x] T4 Update [`architecture.md`](../architecture.md) (also the line about `VITE_API_BASE_URL`, which is deleted), [`ci.md`](../ci.md), the short smoke test and `roadmap.md`; set status to `done`.

## Retro

**Went well**
- The tests found real bugs on their first day. Typing into an amount field after Tab added to the amount instead of replacing it (262.50 and 90 gave 262.59), live since [spec 016](016-installment-form.md). The accessibility rules found a button with too little contrast, close buttons without a name, and date fields that did not tell screen readers their date.
- 82 tests (41 in two sizes) run in about 2 minutes in CI. Proven in [PR #131](https://github.com/muradhaji/payflow/pull/131): with the two old bugs back, CI fails.

**Changed on purpose**
- The long smoke test moved to the [archive](../archive/smoke-test-2026.md) with its results; the [new one](../smoke-test.md) has 5 steps.

**Surprises**
- The first failure looked like an unstable test and was the app. It took four tries to find the cause, and two explanations given on the way were wrong; logging every event in the field ended the guessing.
- The bug with 262.50 was described wrongly in spec 016: the old form refused it only when saving with Enter. The proof with the bug put back showed it, because the first version of the test passed anyway.

**Next time**
- A new test must be seen failing, against the bug it is for, before it counts.
- Safari (WebKit) is the next thing to add if iPhone users report problems.
