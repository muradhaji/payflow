# 005 — Payment state integrity

**Status:** done (2026-11-30) · **Goal:** G2 · **Affects:** api (payment routes, create/update), libs (schemas), web (complete/cancel, edit form) · **Stories:** changes [US-PAY-01](../product/payments.md#us-pay-01-mark-payments-as-paid), [US-PAY-02](../product/payments.md#us-pay-02-undo-a-payment), [US-INST-04](../product/installments.md#us-inst-04-edit-an-installment)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **Marking a payment paid is not safe to repeat** ([H3](../archive/assessment-2026-11.md#4-findings)). `POST /api/installments/toggle` **flips** each payment it names, and both **COMPLETE** and **CANCEL** call it. A double-click, a network retry or a second open tab turns "mark as paid" into "mark as unpaid".
- **The client decides what is paid** ([H2](../archive/assessment-2026-11.md#4-findings)). Create and update store `paid` and `paidDate` exactly as the request sends them, so any client can create a payment that is already "paid", on any date, or rewrite payment history by editing.
- **Problems are silent.** A payment that no longer exists (for example after an edit in another tab) is skipped, and the success message still shows. A `null` item in the toggle request answers `500 UNKNOWN` ([Known issues](../architecture.md#known-issues), pinned in [003/T7](003-api-contract-tests.md#tasks)).
- **Edits can overwrite each other.** An update and a payment change that happen at the same time can lose one of them, because nothing checks that the installment is unchanged since the client loaded it.

## What
- **One route sets the paid state:** `PATCH /api/installments/payments` with `{ paid: true | false, payments: [{ installmentId, paymentId }] }`.
  - It **sets** the state, so the same request twice gives the same result.
  - The **server** sets the paid date: now, when a payment becomes paid. A payment that is already paid keeps its date. Unpaid clears it.
  - If any named payment does not exist or belongs to someone else, nothing changes and the API answers `404 PAYMENT_NOT_FOUND`.
  - The body has a shared schema ([spec 004](004-shared-schemas.md)), so a `null` item answers `400`.
  - The old `POST /api/installments/toggle` is removed once the web app uses the new route.
- **The server owns paid state on create and update:**
  - **Create:** every payment starts unpaid; `paid` and `paidDate` in the request are ignored.
  - **Update:** the request's paid payments must match the stored ones by `_id`, with the same date and amount, and none may be left out (else `400 PAID_PAYMENT_LOCKED`). Their `paid` and `paidDate` stay as stored. Unpaid payments are replaced as sent and stay unpaid.
- **No lost updates:** an update must send the installment's `version` (Mongoose's `__v`) as the client last saw it. If the installment changed in between, the API answers `409 INSTALLMENT_CHANGED` and changes nothing; the web app asks the user to reload.
- **The web app** uses the new route for **COMPLETE** (`paid: true`) and **CANCEL** (`paid: false`), shows an error when a payment is missing, and sends `version` when saving an edit.

**Not included:** the edit form's rebuild that assumes the paid payments are the earliest months ([US-INST-04](../product/installments.md#us-inst-04-edit-an-installment) bug), choosing a paid date other than today ([US-PAY-03](../product/payments.md#us-pay-03-see-when-i-paid) rule), the card header checkbox bug ([payments](../product/payments.md#known-bugs)), dates and money ([006](006-dates-and-money.md)), an API client for the web app ([008](008-api-client.md)).

## Done when
1. ✅ Sending the same `PATCH /api/installments/payments` request twice leaves the same state as sending it once (test).
2. ✅ A paid date is set by the server and never taken from a request: create, update and the payments route ignore `paid` and `paidDate` from the client (tests).
3. ✅ An update that changes, removes or adds a paid payment answers `400 PAID_PAYMENT_LOCKED` and changes nothing (tests).
4. ✅ An update with an old `version` answers `409 INSTALLMENT_CHANGED` and changes nothing (test).
5. ✅ A missing payment answers `404 PAYMENT_NOT_FOUND`, a `null` item answers `400`, and nothing is changed in either case (tests).
6. ✅ `POST /api/installments/toggle` answers `404` (route removed, checked on production), and the web app no longer calls it (checked in the live bundle).
7. ✅ In the web app: **COMPLETE** and **CANCEL** work, double-clicking **COMPLETE** does not undo it, and editing an installment with paid payments still works (manual check on the local dev server, T3 and T8).
8. ✅ After deploy, the [smoke test](../smoke-test.md) passes on production (2026-11-30; step 1 by Claude, steps 2–10 by Murad).

## How
- **Why `PATCH` with `paid` in the body:** the request says the wanted state, not an action, so retries are harmless ([H3](../archive/assessment-2026-11.md#4-findings) suggests exactly this). One route with a flag keeps one code path for **COMPLETE** and **CANCEL**.
- **All or nothing:** the route loads every named installment of the user first and checks that every payment exists. Only then it changes and saves them. It does not use a database transaction: one user rarely changes the same installment from two places at once, and the version check below catches it when they do.
- **Version check:** turn on Mongoose's `optimisticConcurrency` for installments, so every save checks and increases `__v`. `PUT` compares the request's `version` with the stored `__v` first (`409`). A save that loses a race throws Mongoose's `VersionError`, which the error handler also answers as `409 INSTALLMENT_CHANGED`. Responses already include `__v`, so the web app sends that value back as `version`; the shared `Installment` type gets `__v`.
- **Paid payments on update:** matched by `_id`. The server copies `paid` and `paidDate` from the stored payment, so the response always shows the stored state. Unpaid payments may keep or drop their `_id`; any new one gets a new id.
- **Rollout without downtime:** the API and the web app deploy separately (Render, Vercel). So: (1) add the new route next to `toggle`, (2) switch the web app, (3) remove `toggle`. The same for `version`: the API first accepts a missing `version` (old web app), then requires it once the web app sends it.
- **Tests first:** each behavior change starts by changing or adding its API tests and seeing them fail, as in [spec 004](004-shared-schemas.md). The pinned toggle tests ([003/T7](003-api-contract-tests.md#tasks)) are deleted with the route; their cases move to the new route's tests.
- **New codes** (with az and en translations): `PAYMENT_NOT_FOUND`, `PAID_PAYMENT_LOCKED`, `INSTALLMENT_CHANGED`, and the input codes of the new body schema.
- **Rollback:** each step is its own pull request. If one breaks production, redeploy the previous Render deploy or promote the previous Vercel deployment, and revert the merge. Steps (1) and (2) can be rolled back alone, because `toggle` still exists until step (3).

## Tasks
- [x] T1 Library: schema and types for the payments route body (`paid`, `payments`), and the new codes with translations.
- [x] T2 API: `PATCH /api/installments/payments` (set state, server paid date, all or nothing, `404 PAYMENT_NOT_FOUND`), with tests written first and Swagger docs. `toggle` stays.
- [x] T3 Web: **COMPLETE** and **CANCEL** call the new route; a missing payment shows an error. Manual check.
- [x] T4 API: remove `toggle`, its tests and the `null`-item known issue.
- [x] T5 API: create ignores `paid` and `paidDate`; every payment starts unpaid. Tests first.
- [x] T6 API: update keeps paid payments as stored (`400 PAID_PAYMENT_LOCKED`). Tests first.
- [x] T7 API: `optimisticConcurrency`, optional `version` on update, `409 INSTALLMENT_CHANGED` (also for a lost race). Tests first.
- [x] T8 Web: the edit form sends `version` and shows a message on `409` and `400 PAID_PAYMENT_LOCKED`. Manual check.
- [x] T9 API: `version` becomes required on update. Tests. (A missing `version` answers `409 INSTALLMENT_CHANGED`, like a stale one, so an old browser tab is told to reload.)
- [x] T10 Update the feature files in `product/` (US-PAY-01, US-PAY-02, US-INST-04), [`architecture.md`](../architecture.md) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The rollout in small steps (new route, web switch, removal; then optional `version`, web, required) meant production never broke: every API step was live before the web step that needed it, checked on GitHub's deployment statuses and in the live web bundle.
- Tests first again: every behavior change began with a failing test (T2, T4, T5, T6, T7, T9). Tests that already passed before a change (the edit form's round trip, unpaid ids, a current version) were kept to pin what must not break.
- T6–T9 ran in auto mode at Murad's request: each step merged after green CI, and the web steps waited for the API deploys.

**Changed on purpose**
- **COMPLETE** and **CANCEL** set the state; repeating them changes nothing, and an already paid payment keeps its first paid date.
- A missing payment now shows "Some selected payments no longer exist. Reload the page and try again." and changes nothing (before: skipped silently, with a success message).
- The server ignores `paid`, `paidDate` and `_id` on create, and locks paid payments on update (`400 PAID_PAYMENT_LOCKED`).
- An edit saved after a change made elsewhere answers "This payment was changed elsewhere. Reload the page and try again." A save without a `version` gets the same answer (T9, decided by Claude in auto mode: no new code was needed, and it tells an old tab what to do).

**Surprises**
- GitHub auto-merge is turned off for the repository, so each PR was merged by hand after its CI run.
- Removing `toggle` left two unused imports in the controller; the API has no lint setup, so nothing caught it until T6.
- With `optimisticConcurrency`, every save increases `__v`, so the web app has to send the `__v` of the installment its form loaded, not a counter of its own.
- Paid dates are compared by calendar day in UTC. In a time zone west of UTC the edit form would send a paid date one day early (known issue M1) and get `PAID_PAYMENT_LOCKED`; this is for [006](006-dates-and-money.md).

**Next time**
- Ask for GitHub auto-merge to be enabled if auto mode is used again, so merging does not need a watch on CI.
- Next on the roadmap: [006](006-dates-and-money.md) (dates and money), which also covers the input quirks in [Known issues](../architecture.md#known-issues).
