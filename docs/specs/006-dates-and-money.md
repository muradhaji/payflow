# 006 — Dates and money

**Status:** done (2026-12-02) · **Goal:** G2 · **Affects:** libs (schemas, money helpers), api (dates, title, data migration), web (sums, dates), infra (one-off migration of `payflow-dev`, `payflow-test`, `payflow-prod`) · **Stories:** changes [US-INST-01](../product/installments.md#us-inst-01-add-an-installment), [US-INST-04](../product/installments.md#us-inst-04-edit-an-installment) (rules only)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **Calendar dates are stored as moments in time** ([M1](../archive/assessment-2026-11.md#4-findings)). A start or payment date is sent as `2026-10-01`, stored as midnight UTC, and returned as `2026-10-01T00:00:00.000Z`. The web app reads that in local time, so west of UTC it shows **30 September**, and the month filters (overdue, this month) can move a payment to the wrong month. Since [spec 005](005-payment-state.md), the edit form then sends the shifted date back and the save is refused (`PAID_PAYMENT_LOCKED`).
- **Impossible dates are accepted:** `2026-02-30` is saved as 2 March ([Known issues](../architecture.md#known-issues), quirk 1).
- **Money is handled as floating-point numbers** ([M2](../archive/assessment-2026-11.md#4-findings), quirk 2). The server accepts amounts like `0.001`, the total is compared with a float sum, and the web app adds amounts up with its own cent-rounding helpers (`apps/web/src/utils/math.ts`) in about 40 places.
- **Two smaller input quirks** (quirks 3 and 4): a title is saved with the spaces around it, and a month count of `1.5` passes its own check and then fails with a confusing "wrong number of payments".

## What
- **Calendar dates are plain `YYYY-MM-DD` strings** everywhere: in requests, in the database and in responses, for `startDate` and each payment's `date`. Only real dates are accepted (`2026-02-30` → `400 …_DATE_INVALID`). The paid date (`paidDate`) and the timestamps stay moments in time, because they record when something happened.
- **Money has at most 2 decimals.** An amount with more answers `400 AMOUNT_DECIMALS` (or `MONTHLY_PAYMENT_AMOUNT_DECIMALS`, with the payment's index). Totals are added up in whole minor units by **one shared function** in `@payflow/schemas`, used by the API's total check and the web app. Amounts stay numbers in AZN (e.g. `33.33`) on the wire and in the database.
- **The title is saved trimmed:** `"  Phone  "` is saved as `"Phone"`.
- **The month count must be a whole number** (`1.5` → `400 MONTH_COUNT_INTEGER`).
- **Existing data is migrated** once: every stored `startDate` and payment `date` becomes its `YYYY-MM-DD` string (the UTC calendar day it was saved as). A script does this with a dry run and a backup, first on `payflow-dev` and `payflow-test`, then (by Murad) on `payflow-prod`.

**Not included:** storing money as whole minor units in the database and on the wire (see How), currencies other than AZN, choosing a paid date other than today, the edit form's rebuild that assumes paid payments are the earliest months, the language switcher label.

## Done when
1. ✅ `2026-02-30`, `2026-04-31` and `2026-02-29` (not a leap year) answer `400 START_DATE_INVALID` / `MONTHLY_PAYMENT_DATE_INVALID` (tests).
2. ✅ Every installment response returns `startDate` and each `date` as `YYYY-MM-DD` (tests), and the database stores them as strings (checked by the migration script's verify step on all three databases).
3. ✅ With the computer's time zone set west of UTC (e.g. `America/New_York`), the app shows the same dates and month filters as in Baku, and editing an installment with paid payments works (manual check by Murad on production, 2026-12-02; see also T6).
4. ✅ `0.001` or `100.005` as an amount answers `400 …_DECIMALS`; payment totals are compared in minor units by the shared function, and the web app uses the same function (tests; `grep` finds no other summing helper in `apps/web/src`).
5. ✅ A title sent as `"  Phone  "` is saved as `"Phone"`, and `monthCount: 1.5` answers `400 MONTH_COUNT_INTEGER` (tests).
6. ✅ The input quirks 1–4 are gone from [Known issues](../architecture.md#known-issues).
7. ✅ After deploy and the migration, the [smoke test](../smoke-test.md) passes on production (2026-12-02; step 1 by Claude, steps 2–10 by Murad).

## How
- **Dates as strings, not moments:** a payment's date is a day on the calendar, not a moment, so it is stored and sent as text. Comparing and sorting `YYYY-MM-DD` strings works as text, and the web app's `dayjs('2026-10-01')` already reads a plain date as a local calendar day, so the filters and formatting need no time-zone code. Zod 4's `z.iso.date()` checks that the day exists, including leap years.
- **Decision — money stays in AZN, rounded to 2 decimals, summed in minor units.** The alternative is whole minor units (`3333` instead of `33.33`) in the database, the API and the web app. That is the textbook answer, but it touches about 40 places in the web app, every stored amount, and the API contract, for little gain here: with at most 2 decimals and sums done in whole minor units, a `number` represents every amount exactly enough. The shared helpers (`toMinorUnits`, `sumAmounts`) are the only place that does money arithmetic; switching to minor units later stays possible.
- **Migration, safe for production:**
  1. The API first learns to **read both** formats: a stored date that is still a `Date` is returned as its UTC `YYYY-MM-DD`, and every new save stores a string. Deployed before any data changes.
  2. A script (`apps/api/scripts/migrate-006-dates.ts`) converts stored dates. `--dry-run` (default) prints what would change; `--apply` writes a JSON backup of every installment it changes first, then updates them; `--verify` checks that no `Date` values are left. It reads the connection string from an environment variable and prints the database name before doing anything.
  3. Murad runs it on `payflow-prod` (backup, dry run, apply, verify). Atlas's free plan has no automatic backups, so the script's JSON backup is the rollback: a `--restore <file>` option writes it back.
  4. Then the API drops the "read both" code.
- **Paid-payment lock ([spec 005](005-payment-state.md)):** with string dates, "same date" becomes a plain string comparison, which removes the time-zone caveat from 005's Retro.
- **New codes** (with az and en texts): `AMOUNT_DECIMALS`, `MONTHLY_PAYMENT_AMOUNT_DECIMALS`, `MONTH_COUNT_INTEGER`.
- **Tests first,** as in specs 004 and 005: each change starts with a failing API test.
- **Rollback:** each step is its own pull request. If one breaks production, redeploy the previous Render deploy or promote the previous Vercel deployment and revert the merge. The data migration is rolled back with `--restore` while the API still reads both formats (until T8).

## Tasks
- [x] T1 Library + API: only real dates (`z.iso.date()`), whole month counts (`MONTH_COUNT_INTEGER`), with translations. Tests first.
- [x] T2 Library: money helpers (`toMinorUnits`, `sumAmounts`) and the 2-decimals check (`…_DECIMALS` codes, translations); the total check sums in minor units. Tests first.
- [x] T3 Web: use the shared money helpers; remove `utils/math.ts`'s summing helpers. Manual check of add and edit.
- [x] T4 API: save the title trimmed. Test first.
- [x] T5 API: return `startDate` and `date` as `YYYY-MM-DD` and store new dates as strings, while still reading stored `Date` values; the paid-payment lock compares strings. Tests first.
- [x] T6 Web: check dates and month filters with a time zone west of UTC; fix any place that still turns a date into a moment. Manual check. (No code change needed: every web date operation works in local time. The web app's dayjs operations, run in Node under 6 time zones, show the old API value `2026-10-01T00:00:00.000Z` as 30 Sep, month 2026-09, edit form `2026-09-30` in New York, Los Angeles and Honolulu, and the new `2026-10-01` as 1 Oct everywhere. The real-browser check in a western time zone is part of the T10 smoke test.)
- [x] T7 Script: `migrate-006-dates.ts` (dry run, backup, apply, verify, restore); run on `payflow-dev` and `payflow-test`. (Full cycle checked on 3 seeded old-format installments in `payflow-test`, then removed; `payflow-dev`: 4 installments migrated and verified.)
- [x] T8 (Murad) Run the script on `payflow-prod`: dry run, apply (with backup), verify. (Run by Claude with Murad's go-ahead on 2026-12-02: 12 installments, 116 calendar dates, all at midnight UTC; backup `~/payflow-prod-before-006.json`; verify passed.)
  From `apps/api`, with the `payflow-prod` connection string in `MONGO_URI` (never in an argument):
  1. `npx ts-node --transpile-only scripts/migrate-006-dates.ts --db payflow-prod` (dry run: check the listed days)
  2. `… --db payflow-prod --apply --backup ~/payflow-prod-before-006.json` (keep this file until spec 006 is done)
  3. `… --db payflow-prod --verify`
  Rollback, while the API still reads both formats (before T9): `… --db payflow-prod --restore ~/payflow-prod-before-006.json`.
- [x] T9 API: drop the code that reads stored `Date` values; the Mongoose schema stores dates as strings.
- [x] T10 Update the feature files in `product/` (rules and bugs of US-INST-01/04), [`architecture.md`](../architecture.md) (Known issues, M1/M2) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- Tests first again for every API change (T1, T2, T4, T5); tests that already passed (a leap day, cents that add up) were kept to pin what must not break.
- The migration was rehearsed end to end before production: a full dry run → apply → verify → restore → apply cycle on seeded data in `payflow-test`, then `payflow-dev`. On `payflow-prod`, an extra read-only check confirmed all 116 calendar dates were at exactly midnight UTC before applying, so no day could shift.
- The rollout kept production working at every step: the API read both formats (T5) before the data changed (T8), and dropped the old format only after every database verified (T9).
- T1–T7 and T9 ran in auto mode at Murad's request: one PR at a time, merged only after green checks.

**Changed on purpose**
- Impossible dates (`2026-02-30`) and fractional month counts answer `400` (`…_DATE_INVALID`, `MONTH_COUNT_INTEGER`).
- Amounts with more than 2 decimals answer `400 …_DECIMALS`; totals are compared in minor units. Money stays in AZN with 2-decimal precision (Murad's decision).
- Titles are saved trimmed.
- The API returns `startDate` and payment dates as `YYYY-MM-DD` instead of an ISO moment.
- The add and edit forms split amounts with the shared `splitAmount`, which fixes an uneven split (e.g. 0.57 ₼ over 3 months was 0.18, 0.18, 0.21; now 0.19 each).

**Surprises**
- The schedule split had a float bug no test or user had noticed: 341 of 40,012 amount/month pairs split unevenly (totals were always right). The old-vs-new comparison found it.
- A Mongoose `String` path turns a stored `Date` into text like "Thu Jan 15 2026 …", so the "read both" step needed `Mixed` paths and a `toJSON` transform until the migration was done.
- The browser pane's time zone cannot be changed, so the west-of-UTC check (T6) ran the web app's own dayjs operations in Node under six time zones; the real-browser check is part of the smoke test.
- Murad put the production connection string in `apps/api/.env` so Claude could run T8 with his go-ahead.

**Next time**
- Keep old-vs-new comparisons for any change to money or date logic.
- Remove `MONGO_URI_PROD` from `apps/api/.env` once it is no longer needed, or rotate the password.
- Next on the roadmap: [008](008-api-client.md) (API client lib and data fetching for the web app).
