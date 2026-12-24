# Architecture

_How PayFlow is built and deployed today. Updated: 2026-12-23 ([spec 021](specs/021-labels.md)). The pre-monorepo review is in [`archive/assessment-2026-11.md`](archive/assessment-2026-11.md)._

## What it does

Installment tracker. A user creates an installment (title, total amount in the account's currency, number of months, start date). The app splits it into monthly payments, and the user marks payments as paid. Views: overdue, current month, remaining, paid, monthly stats. UI in Azerbaijani (default) and English.

## Repository

One Nx monorepo, `muradhaji/payflow`, using npm workspaces. Nx runs and caches each app's own `package.json` scripts; there are no Nx plugins yet.

```
apps/
  web/    @payflow/web   React web app        (was muradhaji/payflow-frontend, archived)
  api/    @payflow/api   Express API          (was muradhaji/payflow-backend, archived)
  web-e2e/ @payflow/web-e2e  browser tests of the two together
libs/
  schemas/ @payflow/schemas  shared Zod schemas, error codes and types (used by web and api)
docs/     product docs, specs, roadmap, this file
render.yaml                 API deploy config
.github/workflows/ci.yml    CI
```

- **One lockfile** at the root. Dependencies use `^` ranges, updated within their major versions in [002/T2](specs/002-backend-hardening.md#tasks).
- **Node 22**, pinned in `.nvmrc` and `engines`.
- **Root scripts:** `npm run dev`, `npm run build` and `npm run lint` run across all projects.
- **Build order:** in `nx.json`, `build`, `dev` and `test` depend on `^build`, so Nx builds `@payflow/schemas` (and caches it) before any app that uses it.

## Apps

| | Web (`apps/web`) | API (`apps/api`) |
|---|---|---|
| Stack | React 19, Vite 6, Mantine 8, Redux Toolkit (RTK Query) + redux-persist, react-hook-form + Zod (`zodResolver`), i18next, dayjs | Node, Express 5, Mongoose 8 (MongoDB Atlas), bcryptjs, jsonwebtoken, Swagger (`swagger-jsdoc`, `swagger-ui-express`), `helmet`, `express-rate-limit`, `cookie-parser`; request validation with the shared Zod schemas |
| Language | TypeScript (strict), ESM | TypeScript (strict), compiled to CommonJS with `tsc` |
| Config | none: the API is reached at `/api` on the web app's own address | `PORT`, `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGINS`, `CORS_ORIGIN_PATTERN`; `COOKIE_SECURE=false` for local development only; `MONGO_URI_TEST` for the tests only |
| Tests / lint | ESLint; browser tests ([below](#browser-tests-spec-018)) | Vitest + supertest contract tests ([below](#api-tests-spec-003)), no lint |

## Hosting

| | Web | API |
|---|---|---|
| Provider | Vercel (Hobby) | Render (free web service, Oregon) |
| URL | https://payflow-live.vercel.app | https://payflow-api-gpwu.onrender.com |
| Config | Vercel dashboard (below) + `apps/web/vercel.json` (`/api/*` rewrite to Render, then the SPA rewrite) | [`render.yaml`](../render.yaml) |
| Deploys | every push to `main` that affects `@payflow/web` (`nx-ignore`) | every push to `main` that touches `apps/api/**` or root config, after CI passes |

**Vercel settings** (Settings → Build and Deployment):
- Root directory `apps/web`, with "Include files outside the root directory" on
- Install: `cd ../.. && npm ci --workspace=@payflow/web --include-workspace-root --include=dev`
- Build: `npx nx build @payflow/web`, output `dist`
- Ignored build step: `cd ../.. && npx nx-ignore@latest @payflow/web`. Vercel runs it inside `apps/web`; without `cd ../..` it cannot find `nx.json`, crashes, and Vercel builds every commit.
- Node.js 22.x; no environment variables

**The `/api` rewrite** ([spec 009](specs/009-cookie-auth.md)): Vercel forwards `https://payflow-live.vercel.app/api/*` to Render, so the browser sees one site and the login cookie is first-party (there is no custom domain). It is part of the free plan; Vercel waits up to 120 seconds for Render. Vercel caches proxied answers by default, so the API marks every answer `Cache-Control: private, no-store`. Previews call the production API the same way, and are behind Vercel's login.

**Render** starts the API with `cd apps/api && node dist/index.js`, because Swagger reads `src/routes/*.ts` relative to the start folder. The free plan sleeps after about 15 minutes idle, so the first request can take up to a minute.

## CI and branch rules

- **CI** (GitHub Actions, [`ci.yml`](../.github/workflows/ci.yml)): on every PR and push to `main`, four jobs run in parallel: `quality` (format and doc links), `build` (lint and build), `test` (API tests) and `browser` ([browser tests](#browser-tests-spec-018)), for the apps a change affects. A gate job, `ci-ok`, passes only if all of them succeeded. How it works, with diagrams: [`ci.md`](ci.md).
- **Formatting:** Prettier with `.prettierrc.json` (single quotes, trailing commas "es5"). Markdown is not formatted. Editors with a Prettier extension pick up the config automatically.
- **`main` is protected** (ruleset `protect-main`): changes only via pull request, `ci-ok` must pass on an up-to-date branch, no force push, no deletion. The owner merges.

## Databases

MongoDB Atlas, one cluster (AWS us-west-2, Oregon), one database per environment:

| Environment | Database | Used by |
|---|---|---|
| Production | `payflow-prod` | the API on Render |
| Local development | `payflow-dev` | `apps/api/.env` (gitignored) |
| Tests | `payflow-test` | the API tests, locally and in CI, through `MONGO_URI_TEST` |

Each environment has its own Atlas user. The tests use `payflow-ci`, which has `readWrite` on `payflow-test` only, so the CI secret cannot read other data.

**Who may connect** ([spec 020](specs/020-atlas-network-access.md)): Atlas refuses every address that is not on its access list (Network Access → IP Access List), even with the right password. The list is for the whole project, so it covers all three databases:

| Who | Entry | How long |
|---|---|---|
| The API on Render | `74.220.48.0/24` and `74.220.56.0/24`, comment `Render Oregon` | permanent |
| CI | the address of the machine, added by the job ([how](ci.md#access-to-the-database)) | 30 minutes, then Atlas deletes it |
| A developer's computer | its current address, added by hand ([how](#local-development)) | up to 7 days |

- **Never add `0.0.0.0/0`** (every address), except for a short time as the way back when production is down: add it, wait until it is active, restart `payflow-api` on Render.
- **If the API can't connect after a start** ("MongoDB connection error" in Render's logs), first compare the list with `payflow-api` → Connect → Outbound in Render. Render may have changed its ranges.
- Render's ranges are shared by its customers in the region, so the database passwords still matter.

## Local development

1. `nvm use` (Node 22), then `npm ci`.
2. Copy `apps/api/.env.example` to `apps/api/.env` and fill in the `payflow-dev` connection string and a dev `JWT_SECRET`.
3. The web app needs no `.env`: the Vite dev server forwards `/api` to the API (`apps/web/vite.config.ts`), as Vercel does in production. Keep `COOKIE_SECURE=false` in `apps/api/.env` (from `.env.example`), or Safari drops the login cookie on `http://localhost`.
4. `npm run dev` starts the web app on http://localhost:5173 and the API on http://localhost:5050. Port 5000 is taken by AirPlay Receiver on macOS.
5. API tests: add `MONGO_URI_TEST` (the `payflow-ci` connection string) to `apps/api/.env`, then run `npx nx test @payflow/api`.
6. Let your computer in: in Atlas, Network Access → IP Access List → Add IP Address → Add Current IP Address, as a temporary entry. Do it again after a week or on another network. Without it, the API and the tests stop after some seconds with `MongooseServerSelectionError` or a TLS error; that is Atlas refusing the address, not a bug.

## Entities

- **User**: `username` (unique, 6–20 chars, `[a-z0-9]`), `password` (bcrypt hash), `currency` (ISO 4217 code, see [Currency](#currency-spec-012)).
- **Installment**: `user`, `title` (3–50, saved trimmed), `amount` (at most 2 decimals), `monthCount` (whole number), `startDate` (`YYYY-MM-DD` string), `monthlyPayments[]`, `labels[]` (ids; older ones have none stored and read as `[]`), timestamps.
- **Label** ([below](#labels-spec-021)): `user`, `name` (1–30, saved trimmed), `nameKey` (the name for comparing, never sent), `color` (`#RRGGBB`). Unique index on `user` and `nameKey`.
- **MonthlyPayment** (embedded): `date` (`YYYY-MM-DD` string), `amount` (at most 2 decimals), `paid`, `paidDate` (a moment in time, set by the server).

## API

| Method | Path | Auth |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/login` (set both login cookies; login takes `remember`) | – |
| POST | `/api/auth/refresh` (rotates the refresh cookie, `204`) | refresh cookie |
| POST | `/api/auth/logout` (ends this login, clears both cookies, `204`) | – |
| POST | `/api/auth/logout-all` (ends every login of the user, `204`) | login cookie |
| GET, PATCH, DELETE | `/api/auth/me` (read the user, change the currency, delete the account) | login cookie |
| GET, POST | `/api/installments` | login cookie |
| PATCH | `/api/installments/payments` (set paid state) | login cookie |
| GET, PUT, DELETE | `/api/installments/:id` | login cookie |
| GET, POST | `/api/labels` | login cookie |
| PUT, DELETE | `/api/labels/:id` | login cookie |

**API docs:** Swagger UI at [`/api-docs`](https://payflow-api-gpwu.onrender.com/api-docs), built at startup from JSDoc comments in `src/routes/*.ts`.

Errors are returned as `{ message: ERROR_CODE }`. The web app translates the codes with i18n.

**Login** ([spec 009](specs/009-cookie-auth.md), [spec 010](specs/010-refresh-tokens.md)): two `httpOnly` cookies, both `SameSite=Lax` and `Secure` (unless `COOKIE_SECURE=false`).
- `payflow_session` (`Path=/api`): the access token, a JWT (HS256) with `typ: 'access'`, valid for **15 minutes**. Tokens without `typ` (from before spec 010) are refused.
- `payflow_refresh` (`Path=/api/auth`): a random value, stored only as a SHA-256 hash in `refreshtokens` (TTL index on `expiresAt`). Each login is a **family**; `POST /api/auth/refresh` rotates the token. A used token that comes back more than 10 seconds later deletes its family (reuse detection); sooner, it is a second tab and gets `204` with nothing new. Remembered logins (login with `remember: true`, and every sign-up) last 30 days from the last refresh; others get a session cookie and end 24 hours after the login. Lifetimes are in `apps/api/src/config/tokens.ts`; refresh is limited to 60 per address in 15 minutes.

Login and sign-up set both cookies and answer only `_id`, `username` and `currency`. Logout deletes the family and clears both cookies; logout-all deletes every family of the user; account deletion removes them too. A copied access token still works until its 15 minutes end. The API reads only the cookie; an `Authorization` header is ignored. Page scripts never see the token. Changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) with an `Origin` outside the CORS list answer `403 ORIGIN_NOT_ALLOWED`, which backs up `SameSite=Lax` against cross-site request forgery.

## Shared schemas (spec 004)

`libs/schemas` (`@payflow/schemas`) holds every rule both apps need, once. How it was built: [spec 004](specs/004-shared-schemas.md#how).

- **Contents:** the error and success codes (`messages.ts`), limits (`validation.ts`) and regexes (`regex.ts`); Zod schemas for every request body the API validates (`auth.ts`: sign-up, login, delete account; `installment.ts`: create and update); and types (`types.ts`): request types inferred from the schemas, the codes as unions, and the JSON response shapes.
- **Build:** `tsc` to ESM and `.d.ts` files in `libs/schemas/dist`; `zod` is its only dependency. The web app (Vite) imports it as ESM. The API compiles to CommonJS and loads it through Node 22's `require(esm)`. Moving the API to native ESM is on the roadmap under "Later".
- **API:** one `validate(schema)` middleware (`middleware/validate.middleware.ts`) checks `req.body` and answers the **first** issue as `400 { message: CODE }`, plus `{ index }` for an issue inside a list (e.g. the second monthly payment). Sign-up and login check the username and the password in two steps around the database lookup (`.pick()`), so a taken username or an unknown user is reported before the password. The middleware does not replace `req.body`; the schemas change no values.
- **Web:** the forms use the schemas with `zodResolver`. Sign-up adds the form-only confirm field, and the edit form adds "the month count cannot go below the number of paid payments". API types come from the library; `apps/web/src/types/` keeps only the web's own types (auth state, form values, the selected payment).
- **Rules:** every Zod message is an error code from `messages.ts`. A new code also needs its translations in `apps/web/src/locales/`. Checks that compare fields run as soon as the fields they read are valid (`fieldsValid`), so forms show every error at once, while the API still answers field issues first.
- **Deploys:** a change in `libs/` alone redeploys the API (`libs/**` in `render.yaml`) and rebuilds the web app (`nx-ignore` follows the Nx graph); a docs-only change does neither (checked in [004/T9](specs/004-shared-schemas.md#tasks)).

## Web data fetching (spec 008)

Every request goes through one RTK Query client, [`apps/web/src/api/client.ts`](../apps/web/src/api/client.ts). How it was built: [spec 008](specs/008-api-client.md#how).
- **Endpoints:** sign-up, login, delete account; list, one, create, update and delete installments; set payments paid; list, create, update and delete labels. Request and response types come from `@payflow/schemas`.
- **Cache:** the list and each installment are cached under the `Installment` tag (`LIST` and the id). Mutations invalidate what they change, so every page refetches by itself. An update invalidates only on success, so a failed save keeps what the user typed. The edit form always loads the installment fresh, because its `__v` is the version it sends.
- **Errors:** every failure becomes `{ status, code }`, the API's error code or `UNKNOWN`; pages show it with `apiErrorMessage` or the `apiErrorMessages.*` texts.
- **Login:** the client calls `/api` on the web app's own address, so the browser sends the `httpOnly` login cookie by itself ([spec 009](specs/009-cookie-auth.md)). The auth state keeps only the user (persisted, version 1); login and sign-up set it through matchers in the auth slice. `signOut` calls `POST /api/auth/logout` (or `/logout-all` for **Log out on all devices**), then clears the user, resets the cache and purges the persisted state. The login form sends `remember` from its **Remember me** box (unchecked by default).
- **Refresh:** a `401` with `TOKEN_INVALID`, `TOKEN_NOT_PROVIDED` or `USER_NOT_FOUND` first calls `POST /api/auth/refresh` once and retries the request ([spec 010](specs/010-refresh-tokens.md)); requests that fail together share one refresh.
- **Session expiry:** if the retry still answers such a `401`, the client dispatches `sessionExpired`: the auth slice drops the user, the cache is reset, the private routes go to **Log in**, and the login page shows the session message. Other `401`s (wrong password) do not log out.
- **Mark as paid and as unpaid** share `useSetPaymentsPaid`, which also shows **Undo** after marking as paid; pages clear their selection after each request.

## Web design system (spec 011)

- **The design** is a private [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p), the source of truth for colors, type, spacing and layout ([why](specs/011-design-system.md#the-approved-design)). Read it before changing the UI. The colors are its Tide palette, teal in light and dark ([spec 019](specs/019-tide-colours.md)); the layout is the Cobalt design of spec 011.
- **Styling:** the Mantine theme, Mantine props and CSS modules; nothing else. Mantine's styles are imported in `main.tsx` before the app, so the app's own classes win.
- **Tokens** live in `apps/web/src/theme/theme.ts`: the color ramps, font (Onest, bundled with the app, plus a 4 KB subset of Inter for currency signs Onest lacks), sizes, radius and component defaults, and the `--pf-*` variables for color roles with their light and dark values. Components use the roles or the `brand`, `danger` and `gray` colors, never a hex value. The one exception is the loading spinner, which shows before the theme is loaded; `index.html` and `site.webmanifest` also name the light page color for the browser. The heights of buttons, tabs and other pills are there too, as `--pf-pill-*` in `theme.module.css` ([spec 022](specs/022-simpler-payments.md)): `size='md'` is for a page's main button and those beside it, `sm` for all others. On phones `styles/tapArea.module.css` makes the area to tap larger than the pill.
- **App icons** in `apps/web/public/`: "Pay" on the phone and install icons, "P" on the browser tab icons and `icon.svg`, white on the Tide teal ([spec 019](specs/019-tide-colours.md)).
- **Button variants** on top of Mantine's: `soft` (quiet actions) and `strong` (the main action on selected payments).
- **Shell:** `Layout` holds the header, the page, the footer, the phone bottom bar (below 768 px) and the account menu. Every route renders inside it.
- **Shared components** in `components/common/`: `EmptyState`, `Amount` and `AmountInput`, `PaymentRows`, `SelectionActions`, `ProgressRing`, and `Hero` with `HeroAmount`: the teal panel with a page's main number, which shrinks to fit.
- **Payments page** ([spec 013](specs/013-payments-page.md)), in `components/payments/`: one `PaymentsPage` behind four routes, one per tab (`tabs.ts` decides which payments a tab lists and how many a closed card shows). The month of **By month** lives in the address (`useMonthParam`). The label filter does too (`useLabelFilter`), and links between the tabs keep it. The selection is kept under a key per tab, month and filter, so it never outlives the list it was made in. A closed card only hides payments ([spec 022](specs/022-simpler-payments.md)): they stay part of the selection and of the sums.
- **Dashboard** ([spec 014](specs/014-dashboard.md)), in `components/dashboard/`: the teal panel, the cards, **Due now** and the installments, each computing its numbers from the installments query. The cards use the same rule as the tabs (`tabs.ts`), so their amounts always match.
- **Add and edit form** ([spec 016](specs/016-installment-form.md)): one `InstallmentForm`; each page gives it the starting values, the rules (a Zod resolver), how to build the schedule and what saving does.
- **Log in and Sign up** ([spec 017](specs/017-home-and-login.md)) share `AuthPage`, which also sends a logged-in user to the dashboard.
- **Messages about a whole form** are `FormMessage` in `components/common/`.
- **Amount fields** are always `AmountInput`, never Mantine's `NumberInput`: that one reports "262.50" as text, which the schemas refuse, and calls `onFocus` late, on a timer.
- **Amounts** are shown only through `formatAmount` (`utils/formatAmount.ts`), in the account's currency ([spec 012](specs/012-currency.md)).
- **Theme:** Mantine's color scheme, `auto` by default; a choice is kept in `localStorage` under `my-app-color-scheme`.

## Payments in order (spec 007)

How it was built: [spec 007](specs/007-ordered-payments.md#how).

- **Rule:** in each installment, the paid payments are always its earliest months, with no gap. Paying goes forward from the oldest unpaid month; cancelling goes back from the latest paid one.
- **Library** (`libs/schemas/src/order.ts`, `schedule.ts`): `isPaidInOrder`, `payRange`, `cancelRange`, `blockingPayment`; `addMonths`, `buildSchedule`, `rebuildSchedule`. They have unit tests (Vitest, `libs/schemas/test/`), the library's first; CI runs them in the `test` job.
- **API:** `PATCH /api/installments/payments` applies the request in memory, checks `isPaidInOrder` for every named installment, and answers `400 PAYMENTS_NOT_IN_ORDER` (saving nothing) when one fails.
- **Web:** ticking a payment selects the range that must go with it (`payRange` / `cancelRange`) among the payments the page lists; unticking removes the months that depend on it. The add form uses `buildSchedule`; the edit form rebuilds from the saved payments with `rebuildSchedule`, so unpaid payments keep their ids.

## Dates and money (spec 006)

How it was built: [spec 006](specs/006-dates-and-money.md#how).

- **Calendar dates** (`startDate`, each payment's `date`) are plain `YYYY-MM-DD` strings in requests, in the database and in responses; only real days are accepted (Zod's `z.iso.date()`). The web app reads them with `dayjs('2026-10-01')`, a local calendar day, so every time zone shows the same day and month. Moments in time (`paidDate`, `createdAt`, `updatedAt`) stay `Date` values.
- **Money** is stored as numbers with at most 2 decimals (`…_DECIMALS`). All money arithmetic, in the API and the web app, goes through `libs/schemas/src/money.ts`: `toMinorUnits`, `fromMinorUnits`, `hasAtMostTwoDecimals`, `sumAmounts` (adds up in whole minor units) and `splitAmount` (even split rounded down to the minor unit, leftover to the last payment).
- **Data migration:** dates saved before spec 006 were converted once with `apps/api/scripts/migrate-006-dates.ts` (dry run, backup, apply, verify, restore) on all three databases (2026-12-02).

## Currency (spec 012)

- **One currency per account**, on the user (`currency`, an ISO 4217 code, `AZN` by default; users from before have none stored and read as `AZN`). Installments hold no currency, and changing it changes no amount.
- **The list** is `CURRENCIES` in `libs/schemas/src/currency.ts`: code and sign, in menu order. The API validates with it (`CURRENCY_INVALID`) and the web app builds its menu and signs from it. A new sign must exist in one of the web app's fonts; otherwise the currency shows its code.
- **Without cents** (`hasCents`, e.g. JPY): `splitAmount`, `buildSchedule` and `rebuildSchedule` take the currency and split a whole total into whole amounts. The API keeps "at most 2 decimals" for every currency.
- **The web app** stores the user, with the currency, in the auth slice and reloads it at start with `GET /api/auth/me`, so changes from other devices arrive. `useCurrency` reads it.

## Labels (spec 021)

How it was built: [spec 021](specs/021-labels.md#how).

- **Names:** `labelNameKey` in the library decides when two names are the same. The API stores its result as `nameKey`, and the unique index refuses the second (`400 LABEL_EXISTS`), also when both arrive together. The web app uses the same function to warn while typing.
- **Colors** (`libs/schemas/src/labelColor.ts`): a label stores one code, also for the 8 predefined colors. `labelTones` gives the background, text and dot for each theme: the approved ones for the 8, and for any other code calculated ones with readable text. `randomLabelColor` is the only generator. In the web app, `LabelChip`, `LabelChips` and `LabelDot` show them.
- **On an installment:** `POST` and `PUT /api/installments` take an optional `labels`; each has to be a label of the user (`400 LABEL_NOT_FOUND`). Left out on `PUT`, the stored ones stay.
- **Deleting a label** first removes it from the installments, which raises their `__v`, then deletes it. There is no transaction: after a failure the label is still there and can be deleted again. The web app ignores ids without a label.
- **Cache:** labels have their own tag. Creating one does not reload the installments, because that would reset an open edit form; deleting one does.

## Payment state (spec 005)

The server owns whether a payment is paid and when. How it was built: [spec 005](specs/005-payment-state.md#how).

- **Mark paid or unpaid:** `PATCH /api/installments/payments` with `{ paid, payments: [{ installmentId, paymentId }] }` **sets** the state, so the same request twice gives the same result. Becoming paid sets the paid date to the server's time; an already paid payment keeps its date; unpaid clears it. If any named payment is missing, nothing is saved (`404 PAYMENT_NOT_FOUND`). There is no database transaction: all payments are checked first, then saved.
- **Create:** only each payment's date and amount are used; every payment starts unpaid with a new id.
- **Update:** paid payments must come back by `_id` with the same date and amount, none may be left out, and none may become paid or unpaid (`400 PAID_PAYMENT_LOCKED`). The server keeps their stored paid state and date. Unpaid payments are taken as sent, keeping their `_id` when it matches a stored unpaid payment.
- **Version (no lost updates):** installments use Mongoose's `optimisticConcurrency`, so every save checks and increases `__v`. An update must send `version` (the `__v` it loaded); a different or missing one answers `409 INSTALLMENT_CHANGED`. A save that loses a race (`VersionError`) gets the same answer from the error handler. The web app sends `version` from the installment its edit form loaded.

## API safety (spec 002)

- **Errors** ([002/T3](specs/002-backend-hardening.md#tasks), [002/T4](specs/002-backend-hardening.md#tasks)): Express 5 passes errors from `async` handlers to one error handler (`middleware/error.middleware.ts`), which answers `500 UNKNOWN` and logs the error. A duplicate username at the database answers `400 USERNAME_EXISTS`. A request without a JSON body gets `req.body = {}`.
- **Input guards** ([002/T4](specs/002-backend-hardening.md#tasks)): username and password must be strings; invalid ids answer `404`. Full request validation moved to the shared schemas in [spec 004](specs/004-shared-schemas.md) ([above](#shared-schemas-spec-004)).
- **Login** ([002/T5](specs/002-backend-hardening.md#tasks)): unknown user and wrong password both answer `401 INVALID_CREDENTIALS`.
- **Rate limit** ([002/T6](specs/002-backend-hardening.md#tasks)): login (failed attempts only) and sign-up (all attempts): 10 per IP in 15 minutes, then `429 TOO_MANY_REQUESTS`; failed logins are also limited to 10 per username in 15 minutes, from any address ([009/T3](specs/009-cookie-auth.md#tasks)). Counts are kept in memory, which fits one server. `trust proxy` is 2: requests pass Vercel's rewrite and Render's proxy, so `X-Forwarded-For` reads "visitor, vercel". A caller who skips Vercel can fake that address, which is why the per-username limit exists.
- **CORS** ([002/T7](specs/002-backend-hardening.md#tasks)): browsers may call the API only from `CORS_ORIGINS` (exact origins), origins matching `CORS_ORIGIN_PATTERN` (Vercel previews), and the API's own origin (Swagger). Values are in `render.yaml`; local default is `http://localhost:5173`. How it works, with diagrams: [`cors.md`](cors.md).
- **Headers** ([002/T7](specs/002-backend-hardening.md#tasks)): `helmet` defaults (CSP, HSTS, `nosniff`, frame and referrer policies); no `X-Powered-By`.

## API tests (spec 003)

Contract tests in `apps/api/test/` check the status code, error code and response shape of every route. They describe the API as it works today. How they work: [spec 003](specs/003-api-contract-tests.md#how).

- **Run:** `npx nx test @payflow/api` (Vitest). Never cached by Nx, because results depend on the database. In CI they run when the API is affected; a failing test blocks the merge and the Render deploy.
- **Database:** only `payflow-test`. A global setup stops the run before any request if `MONGO_URI_TEST` points anywhere else. `JWT_SECRET` is random per run.
- **Requests** go to the app in memory with supertest (`src/app.ts`, no port). `src/index.ts` only connects and listens.
- **Test data:** each file creates users with random names (`t` + 12 hex characters) and deletes them through `DELETE /api/auth/me`, which also deletes their installments. A full run leaves nothing behind.
- **Rules for new tests:**
  - Compare error codes as plain strings (`'INVALID_CREDENTIALS'`), not the constants: the web app relies on the exact text.
  - Keep each file under 10 sign-ups and 10 failed logins: the rate-limit counts live in memory, per test file. The limits themselves are tested in `rate-limit.test.ts`.
  - A known bug is pinned as today's behavior with a "known bug" comment, listed below, and changed on purpose by the spec that fixes it.

## Browser tests (spec 018)

Playwright tests in `apps/web-e2e` use the app as a person does, in a computer's and a phone's size: the main flows, and for every page in both themes the WCAG A and AA rules that axe can check (colors, labels) and sideways scrolling.

- **Run:** `npx nx e2e @payflow/web-e2e`. It builds both apps and starts them on their own ports, so `npm run dev` can stay open. The first time, download the browser: `npx playwright install --only-shell chromium`. Needs `MONGO_URI_TEST` in `apps/api/.env`.
- **Real API, real database:** `payflow-test`, as in the [API tests](#api-tests-spec-003); `servers/api.cjs` stops for any other.
- **Accounts:** the `account` fixture signs up a new user, logs the page in and deletes the user afterwards. `api` prepares data for it (`support/data.ts`). Each test sends its own invented address, so the sign-up limit doesn't stop the suite.
- **Writing tests:** find elements by role and label, not by class. Build dates from today. Try a new test against the bug it is for: a test that never failed proves little.
- **When one fails in CI:** download `playwright-report` from the run's page and open it with `npx playwright show-report <folder>`; it has every step with pictures. A test that passes only on the retry is marked flaky: look for the cause, it may be the app.

## Known issues

Still open (details in the [assessment findings](archive/assessment-2026-11.md#4-findings); the [roadmap](roadmap.md) says which spec addresses each):

- The API and `libs/schemas` have no lint setup (no ESLint config or `lint` script), so `nx affected -t lint` checks only the web app.
- `npm audit`: 4 moderate findings in `i18next` and `swagger-jsdoc` (and their dependencies); fixes need major upgrades.

Fixed in [spec 002](specs/002-backend-hardening.md): [C1, H1, H4, M6](archive/assessment-2026-11.md#4-findings) (crash on async errors, critical/high dependencies, no login limit and username leak, open CORS and no security headers), and no shared formatting. Fixed in [spec 003](specs/003-api-contract-tests.md): no automated API tests. Fixed in [spec 004](specs/004-shared-schemas.md): rules and types copied in both apps, a `null` monthly payment answering `500`, and `0` answering "required" instead of "too low". Fixed in [spec 005](specs/005-payment-state.md): [H2, H3](archive/assessment-2026-11.md#4-findings) (client-controlled paid state, the toggle that flipped payments, lost updates) and a `null` toggle item answering `500`. Fixed in [spec 007](specs/007-ordered-payments.md): payments paid out of order, which broke the edit form's rebuild; rebuilt unpaid payments getting new ids; the card header checkbox; the web build's hook warnings. Fixed in [spec 010](specs/010-refresh-tokens.md): logins that could not be ended from the server, and no way to log out other devices. Fixed in [spec 009](specs/009-cookie-auth.md): the login token readable by page scripts in `localStorage` (now an `httpOnly` cookie). Fixed in [spec 008](specs/008-api-client.md): an expired login leaving the app looking logged in, the previous user's installments staying in memory after logout, and the token stored twice. Fixed in [spec 006](specs/006-dates-and-money.md): [M1, M2](archive/assessment-2026-11.md#4-findings) (calendar dates stored as moments, float money) and the installment input quirks (impossible dates, float totals, untrimmed titles, fractional month counts).
