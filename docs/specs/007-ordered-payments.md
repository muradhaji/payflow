# 007 — Payments in order

**Status:** done (2026-12-03) · **Goal:** G2 · **Affects:** libs (ordering rules, schedule rebuild), api (payments route), web (selection, edit form) · **Stories:** changes [US-PAY-01](../product/payments.md#us-pay-01-mark-payments-as-paid), [US-PAY-02](../product/payments.md#us-pay-02-undo-a-payment), [US-INST-04](../product/installments.md#us-inst-04-edit-an-installment)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **Any month can be paid, in any order.** A user can pay March while January and February are still unpaid. Real installment plans are paid month by month; paying early means paying the *next* month.
- **Out-of-order payments break editing** ([US-INST-04](../product/installments.md#us-inst-04-edit-an-installment) bug). When the total or the number of months changes, the edit form rebuilds the unpaid payments from "start date + number of paid months". With March paid first, that drops January and adds March a second time; the API accepts it, because the total and the count are still right.
- **The schedule logic lives inside the forms.** The add and edit forms each build the schedule in the component, untested, and the web build shows 3 React hook warnings (2 in the edit form, 1 in the dashboard's monthly stats).
- **A selection bug:** the checkbox in a card's header can't clear that installment's selection unless every payment on the page is selected ([payments](../product/payments.md#known-bugs)).

## What
- **Pay in order:** in each installment, the paid payments are always its earliest months, with no gap. Paying takes the oldest unpaid month, or several in a row from it (Jan; Jan + Feb). Cancelling goes the other way: the latest paid month, or several in a row back from it (Mar; Mar + Feb). Murad confirmed (2026-12-02): cancelling is also in order, from last to first, and production has no out-of-order payments today.
- **The API enforces it:** `PATCH /api/installments/payments` refuses a request that would leave a gap in any installment (`400 PAYMENTS_NOT_IN_ORDER`) and changes nothing. Several installments in one request still work; the rule applies to each separately.
- **The web app guides the user** (Murad's choice): ticking a month also selects the earlier unpaid months of that installment (paying), or the later paid months (cancelling), among the months the page lists; unticking one also unticks the months that depend on it. The **COMPLETE** / **CANCEL** total includes them all.
- **The schedule logic moves to `@payflow/schemas`:** building a schedule (add form) and rebuilding it while keeping the paid months (edit form), with unit tests. The forms only call it.
- **Fixed on the way:** the rebuild bug above, the edit form giving rebuilt unpaid payments new ids where the month did not change, the card header checkbox, and the 3 hook warnings.

**Not included:** choosing a paid date other than today, partial payments, an API client for the web app ([008](008-api-client.md)), the language switcher.

## Done when
1. ✅ Paying March while January is unpaid, paying Jan + Mar, or cancelling January while February is paid answers `400 PAYMENTS_NOT_IN_ORDER` and changes nothing; paying or cancelling in order works, also across several installments in one request (tests).
2. ✅ The schedule functions in `@payflow/schemas` have unit tests, including: an even split, the leftover on the last payment, a rebuild that keeps the paid months and their ids, and a month count lower than the paid months.
3. ✅ In the web app: ticking March on **Remaining** also selects January and February of that installment, and the total shows all three; on **Paid**, ticking January also selects the later paid months; unticking reverses it; the card header checkbox selects and clears its installment (manual check).
4. ✅ Editing an installment's total or month count keeps the paid months where they are and rebuilds only the unpaid ones, with the same ids for months that stay (manual check and unit tests).
5. ✅ The web build shows no React hook warnings.
6. ✅ After deploy, the [smoke test](../smoke-test.md) passes on production (2026-12-03; step 1 by Claude, steps 2–10 and the order checks by Murad).

## How
- **One rule, in the library:** small pure functions in `libs/schemas/src/payments.ts` (or a new `schedule.ts`), e.g. "the months that must be selected with this one" and "are the paid months a prefix?". The API uses them to refuse a request; the web app uses them to select. Months are ordered by their `YYYY-MM-DD` date ([spec 006](006-dates-and-money.md)), which sorts as text.
- **API check:** after applying the request to each named installment in memory, its paid payments must be exactly its earliest payments; otherwise `400 PAYMENTS_NOT_IN_ORDER` and nothing is saved. This sits next to the existing all-or-nothing check ([spec 005](005-payment-state.md)).
- **Pages that show only some months** (**Overdue**, **This month**): Murad decided (2026-12-03) not to handle this now, because the user experience will change in the redesign. Ticking a month auto-selects only months the page lists; if an earlier unpaid month is not listed (e.g. an overdue one, seen from **This month**), nothing hidden is added, and the API answers `PAYMENTS_NOT_IN_ORDER` with its message.
- **Schedule rebuild with ordered payments:** the paid months are the first ones, so the rebuild keeps them and splits the rest over the remaining months from the first unpaid month, reusing the existing ids of unpaid months that stay. `splitAmount` ([spec 006](006-dates-and-money.md)) does the money part.
- **New code** (with az and en texts): `PAYMENTS_NOT_IN_ORDER` — en "Payments must be paid and cancelled in order, month by month.", az "Ödənişləri yalnız sıra ilə ödəmək və ləğv etmək olar." (chosen by Murad).
- **Tests first:** API tests for the order rule, and the library gets its first unit tests (Vitest), so the schedule logic is tested directly.
- **Rollout:** the API rule goes live after the web app selects in order, so the app never sends a request the API refuses. Order: library → web selection → API rule.
- **Rollback:** each step is its own pull request; redeploy the previous Render or Vercel deployment and revert the merge. No data changes.

## Tasks
- [x] T1 Library: ordering functions and the schedule build/rebuild functions, with Vitest unit tests (the library's first). Tests first.
- [x] T2 Library: `PAYMENTS_NOT_IN_ORDER` code with az and en texts.
- [x] T3 Web: the add form builds its schedule with the library function.
- [x] T4 Web: the edit form rebuilds with the library function (paid months kept, unpaid ids kept); fixes the rebuild bug and the hook warnings. Manual check. (The rebuild starts from the saved payments: the old code dropped the unpaid payments from the form while the amount field was briefly empty during typing, which also lost their ids. With the saved total and month count, the saved schedule is shown unchanged, so opening the edit page no longer re-splits amounts set by hand.)
- [x] T5 Web: in-order selection for **COMPLETE** and **CANCEL** (auto-select and auto-unselect, only among the months the page lists), and the card header checkbox fix. Manual check.
- [x] T6 API: refuse out-of-order requests (`400 PAYMENTS_NOT_IN_ORDER`), after the web app from T5 is live. Tests first.
- [x] T7 Update the feature files in `product/` (US-PAY-01, US-PAY-02, US-INST-04, Known bugs), [`architecture.md`](../architecture.md) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The rule lives once in the library and is used by both sides: the web app guides (auto-selecting ranges), the API enforces. The rollout put the web selection live before the API refused anything, checked on Vercel's deployment status.
- The library got its first unit tests (Vitest). `addMonths` was compared with the web app's dayjs on 40,552 start date/month cases with no difference before the forms switched to it.
- T1–T6 ran in auto mode at Murad's request, one PR at a time, merged only after green checks.

**Changed on purpose**
- Payments are paid forward and cancelled backwards, month by month (Murad's decisions); out-of-order requests answer `400 PAYMENTS_NOT_IN_ORDER` ("Ödənişləri yalnız sıra ilə ödəmək və ləğv etmək olar.").
- Pages auto-select only the months they list; nothing hidden is added (Murad: the user experience will change in the redesign).
- The edit form keeps the saved schedule while the total and the month count are unchanged, so opening it no longer re-splits amounts set by hand.

**Surprises**
- The browser check of T4 found that the old edit form dropped the unpaid payments while the amount field was briefly empty during typing, so they came back with new ids. Rebuilding from the saved payments fixed it.
- The "3 hook warnings" were 2 in the edit form and 1 in the dashboard's monthly stats, not all in the forms.
- Removing the last "Known bugs" entry would have broken links from specs 005 and 007; the heading stays with "None known right now."

**Next time**
- Keep checking a form's behavior while typing, not only the final value.
- Next on the roadmap: [008](008-api-client.md) (API client lib and data fetching for the web app).
