# 013 — Payments page

**Status:** done · **Goal:** G3 · **Affects:** web · **Stories:** changes [US-DASH-02](../product/dashboard.md#us-dash-02-jump-to-a-filtered-list), [US-DASH-03](../product/dashboard.md#us-dash-03-look-at-another-month), [US-INST-02](../product/installments.md#us-inst-02-see-all-my-installments), [US-PAY-01](../product/payments.md#us-pay-01-mark-payments-as-paid) and [US-PAY-02](../product/payments.md#us-pay-02-undo-a-payment); fixes a [dashboard known bug](../product/dashboard.md#known-bugs)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **Payments are spread over five pages** (overdue, this month, unpaid, paid, all). Moving from one to another goes through the dashboard, although they show the same thing with a different filter.
- **The words are wrong.** The app calls one thing "debt", "payment" and "installment". **COMPLETE** and **CANCEL** sound as if PayFlow moves money, and "Cancel" also closes dialogs.
- **A refused payment is not explained.** On **This month**, a payment whose earlier month is still unpaid can be selected, and only the server then answers that payments go in order ([spec 007](007-ordered-payments.md)).
- **A wrong click is slow to repair:** open the paid payments, find them, select them, cancel them.
- The approved design has an answer for all of these ([spec 011](011-design-system.md#the-approved-design)).

## What
- **One Payments page with five tabs:** Overdue, This month, Unpaid, Paid and All. Each tab keeps today's address (`/payments/overdue`, `/payments/current`, …), so bookmarks, the Back button and the dashboard's links keep working. No breadcrumbs.
- **One card per installment**, with a ring for its progress, "5 of 12 paid", the sum of the listed payments, and the payments themselves, always open. Overdue payments say **Overdue**, payments of the current month say **Due now**. The **Paid** tab shows each paid date, as today. The card's title opens the details.
- **Above the cards:** the total of the tab, **Select all**, and **Mark as paid** (on **Paid**: **Mark as unpaid**) with the selected sum. Selecting works as today, one click per installment or for the page.
- **This month** gets arrows to the previous and next month beside the month picker. The chosen month is part of the address (`?month=2027-01`), so it survives a reload and the Back button. This fixes the known bug where it resets.
- **All** lists the installments without their payments, the finished ones in their own group, **Finished**, at the end.
- **Blocked payments:** when an earlier month is unpaid, the payment has no checkbox and says which month comes first, e.g. "Mark October as paid first". That text is a link to the tab and month where it can be marked.
- **Undo** in the message after **Mark as paid**, for 10 seconds: it marks exactly those payments as unpaid again.
- **New words, in the whole app:** the purchase is an **installment** (az "taksit"), one month of it is a **payment** (az "ödəniş"), "debt" goes away. The buttons on the details page change with the ones here. The dashboard's title becomes **Dashboard**, because the new page is called **Payments**.

**Not included:** the dashboard's and the details page's new layout (014 and later); undo after **Mark as unpaid** (see How); choosing the paid date; searching or sorting installments; API changes.

## Done when
1. The five tabs show the same payments and totals as today's five pages for the same account (compared before and after).
2. Each old address opens its tab, and Back returns to the previous tab and month (manual check).
3. `/payments/current?month=2027-01` opens January 2027; an impossible month opens the current one.
4. An installment with an unpaid October shows its December payment without a checkbox, and the link opens October's payment; **Select all** leaves blocked payments out, so the server never answers `PAYMENTS_NOT_IN_ORDER` for a selection made on one up-to-date page.
5. After **Mark as paid**, **Undo** brings back the exact state from before (manual check).
6. `grep -rniE "debt|borc" apps/web/src/locales` finds nothing.
7. Works at 360, 768 and 1280 px, in both themes and languages, with AZN and a long code like CHF (manual check).
8. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p) screens "Payments" (all tabs), "blocked", "undo" and "empty"; read the current version before building.
- **Decision 1 — tabs are links.** Each tab is a route, as today, inside one page component. `FilteredPayments` from [spec 011](011-design-system.md) already serves four of the five.
- **Decision 2 — the selection starts empty on every tab and month**, as today. A selection that stays while hidden could mark payments nobody sees.
- **Decision 3 — blocked means: the first listed payment is not the installment's oldest unpaid one.** Payments are in order, so then every listed payment of that installment is blocked. In practice this happens only on **This month**. The rule is a small function in the shared library beside `payRange`, with tests.
- **Decision 4 — undo only after Mark as paid.** Undoing **Mark as unpaid** would mean marking the payments paid again, and the server then sets today as the paid date, so the original dates would be lost and "Undo" would not be true. Restoring them needs an API change. (Proposed by Claude, accepted with the spec.)
- **Undo** sends the same request as **Mark as unpaid** with the payments of the message. If something changed in between and the server refuses, the usual error shows and the list reloads.
- **Amounts:** inside the cards without the currency sign, as in the mockup; the totals and buttons have it.
- **Texts**, English from the mockup, Azerbaijani proposed by Claude and accepted with the spec (Murad, 2026-12-12: run in auto mode); Murad may still change single words:

| Where | English | Azerbaijani |
|---|---|---|
| Tabs | Overdue / This month / Unpaid / Paid / All | Gecikmiş / Bu ay / Qalan / Ödənmiş / Hamısı |
| Button | Mark as paid | Ödənildi |
| Button | Mark as unpaid | Ödənilmədi |
| Buttons | Select all / Clear | Hamısını seç / Təmizlə |
| Total | Total | Cəmi |
| Card | 5 of 12 paid | 5/12 ödənilib (the ending of "5-i" changes with the number) |
| Row | Overdue / Due now | Gecikib / İndi ödənilməli |
| Blocked | Mark October as paid first | Əvvəlcə bunu ödəyin: oktyabr |
| Group | Finished | Bitmiş |
| Message | 3 payments marked as paid. | 3 ödəniş ödənilmiş kimi qeyd edildi. |
| Message | 3 payments marked as unpaid. | 3 ödəniş ödənilməmiş kimi qeyd edildi. |
| Message | Undo / Undone. | Geri qaytar / Geri qaytarıldı. |
| Empty tab | All caught up. There are no payments in this list. | Hər şey qaydasındadır. Bu siyahıda ödəniş yoxdur. |
| No installments | No installments yet | Hələ taksit yoxdur |
| Dashboard title | Dashboard | İcmal |

- **Rollout:** web only. T1 changes words on today's pages, so it can go live before the new page.
- **Rollback:** promote the previous Vercel deployment and revert the merge. Nothing is stored differently.

## Tasks
- [x] T1 Web: the new words in the whole app, in both languages, including errors and messages; the dashboard's title.
- [x] T2 Web: the Payments page with its tabs, month arrows and address, cards, row statuses, **All** with **Finished**, empty states. Read the current mockup first.
- [x] T3 Library and web: the blocked rule with tests, the text with its link; **Undo** after **Mark as paid**.
- [x] T4 Update the feature files in `product/` (dashboard, payments, installments), [`architecture.md`](../architecture.md), the smoke test's wording and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The shared pieces from [spec 011](011-design-system.md) made five pages into one without touching the API.
- Changing the words first, on the old pages, kept the page's pull request about the page.
- Each tab's total was compared with a sum computed from the API's own data, and **Undo** with a full copy of the payments from before.

**Changed on purpose**
- In Azerbaijani the progress is "5/12 ödənilib", because the ending of "5-i" changes with the number.
- The empty **Paid** tab says "No paid payments yet": "All caught up" would be wrong there.
- Button labels are in normal case in the whole app, as in the mockup, not only the two that changed.
- Deleting an installment opens the **All** tab instead of the dashboard.

**Surprises**
- None in production. On phones the text of a blocked payment wraps to two lines and first touched the edge of its row; fixed before the merge.

**Next time**
- The texts in the spec's table were about a third of those that had to change (errors, dialogs, empty states). List all of them in the spec when words change.
- An **Undo** after **Mark as unpaid** needs the API to keep or accept the original paid dates; a spec of its own if it is ever wanted.
- Next on the roadmap: 014+ (the dashboard first).
