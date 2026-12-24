# Roadmap

Goals run in order: **G1**, then **G2**, then **G3**.

| # | Spec | Goal | Status |
|---|---|---|---|
| – | Write [`product/`](product/) (current features and user stories, one file each) | Foundation | done |
| [001](specs/001-nx-migration.md) | Nx migration: one repo, CI, deploys (no behavior change) | G1 Nx | done |
| [002](specs/002-backend-hardening.md) | Backend hardening: crash fix, dependency updates, rate limiting, CORS, shared Prettier config | G2 Backend | done |
| – | *Optional:* evaluate moving the API from Render to Vercel (serverless). Gains per-PR API previews and no 60 s wake-up; costs a startup rework (reuse the database connection; the app is already exported since [003/T1](specs/003-api-contract-tests.md#tasks), bundle `src/routes` for Swagger) and a shared rate-limit store. May be skipped. | G2 Backend | optional |
| [003](specs/003-api-contract-tests.md) | API contract tests | G2 Backend | done |
| – | CI: split the single `lint-and-build` job into parallel jobs (quality, build, test) behind one required gate check `ci-ok`, and update the ruleset | G2 Backend | done |
| [004](specs/004-shared-schemas.md) | Shared schemas (Zod) for validation and types, used by web and API | G2 Backend | done |
| [005](specs/005-payment-state.md) | Payment state integrity: server-owned paid state, safe updates | G2 Backend | done |
| [006](specs/006-dates-and-money.md) | Dates and money representation. Also fixes the installment input quirks 1–4 in [Known issues](architecture.md#known-issues), e.g. impossible dates like `2026-02-30` being accepted | G2 Backend | done |
| [007](specs/007-ordered-payments.md) | Payments in order: pay and cancel month by month (enforced by the API, guided by the web app); schedule logic moved to the shared library | G2 Backend | done |
| [008](specs/008-api-client.md) | API client and data fetching for the web app | G3 Frontend | done |
| [009](specs/009-cookie-auth.md) | Login in an `httpOnly` cookie instead of `localStorage`, with the API behind a Vercel rewrite | G2 Backend | done |
| [010](specs/010-refresh-tokens.md) | Refresh tokens: 15-minute access tokens, rotating 30-day refresh tokens, logout that ends the login on the server, log out on all devices | G2 Backend | done |
| [011](specs/011-design-system.md) | Design system and layout (redesign foundation): mockup first, theme tokens, one styling system, app shell, shared components, theme follows the device | G3 Frontend | done |
| [012](specs/012-currency.md) | Currency: one per account, any of the 155 in ISO 4217, saved on the user in the database and chosen in the account menu; only the sign changes, amounts are not converted (decided with the [011 design](specs/011-design-system.md#the-approved-design)) | G3 Frontend | done |
| [013](specs/013-payments-page.md) | Payments page: five filter pages become tabs, **Mark as paid** with **Undo**, blocked payments explained, one set of words (installment, payment) | G3 Frontend | done |
| [014](specs/014-dashboard.md) | Dashboard: what is left to pay, what is due now with one button, payments per month, a first page for new users | G3 Frontend | done |
| [015](specs/015-installment-details.md) | Installment details: what is left in a blue panel, remaining payments first | G3 Frontend | done |
| [016](specs/016-installment-form.md) | Add and edit form: one form in two panels, the sum checked while typing | G3 Frontend | done |
| [017](specs/017-home-and-login.md) | Home, login, sign-up, not found and the delete account dialog: the last pages of the [approved design](specs/011-design-system.md#the-approved-design) | G3 Frontend | done |
| [018](specs/018-browser-tests.md) | Browser tests: the app's main flows, readable colors and accessibility rules, checked on every pull request | G3 Frontend | done |
| [019](specs/019-tide-colours.md) | Tide colours: softer teal colours in light and dark, and new app icons | G3 Frontend | done |
| [020](specs/020-atlas-network-access.md) | Close the database to the open internet: Atlas accepts only Render's addresses, the CI machine during its tests and Murad's computer | G2 Backend | in progress |
| [021](specs/021-labels.md) | Labels: group installments with colored labels, filter payments by them and see what is left per label | G3 Frontend | done |
| [022](specs/022-simpler-payments.md) | Simpler Payments page: four tabs, short cards that open, paid payments in **By month**, the installments closest to their end on the dashboard, smaller buttons and tabs | G3 Frontend | done |

**Later:** generate the API docs from the shared schemas, replacing today's hand-written Swagger comments; mobile app (Expo); staging environment; move the API from CommonJS to native ESM (today it loads the ESM shared library through Node 22's `require(esm)`, see [spec 004](specs/004-shared-schemas.md#how)).
