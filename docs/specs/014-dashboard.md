# 014 — Dashboard

**Status:** done · **Goal:** G3 · **Affects:** web · **Stories:** changes [US-DASH-01](../product/dashboard.md#us-dash-01-see-my-totals), [US-DASH-02](../product/dashboard.md#us-dash-02-jump-to-a-filtered-list) and [US-DASH-04](../product/dashboard.md#us-dash-04-see-payments-per-month); adds US-DASH-05 (pay what is due) and US-DASH-06 (start with nothing)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- The dashboard leads with the sum of everything ever bought. What a user wants to know is **what is left** and **what to pay now**; neither stands out today.
- Paying what is due takes a trip to **Overdue** and another to **This month** ([spec 013](013-payments-page.md)).
- A new user sees a page of zeros.
- It is the last of the two main pages in the old layout; the approved design is ready ([spec 011](011-design-system.md#the-approved-design)).

## What
- **The blue panel:** the amount **left to pay**, large; below it how much is paid of the total; beside it one bar per month with **all** payments of a year, paid and unpaid, with the month's amount, the current month in white, and arrows for the year.
- **Five cards**, one per tab of **Payments**, each with its amount and its share of the total in whole percent. **Overdue** is hidden when nothing is overdue, as today.
- **Due now:** the overdue and this month's unpaid payments of all installments, oldest first, each with its installment, date and amount. One button, **Mark as paid** with the sum, marks them all, with the same **Undo** as on **Payments**. A row opens its installment.
- **Installments:** those not finished, each with its progress and what is left, **See all**, and the number of finished ones as a link. Both links open the **All** tab.
- **A first page** for a user without installments: one message and one button.
- **Dropped:** the old **Add** button (the header and the bottom bar have one) and the page title, which the amount left replaces as the page's heading.

**Not included:** the details, form, home and login pages (015 and later); reminders; a chart library; API changes.

## Done when
1. The totals, the five amounts and the monthly amounts equal those computed from the API's data for the same account.
2. **Mark as paid** in **Due now** marks exactly the listed payments, and **Undo** brings back the exact state from before.
3. With no installments the first page shows; with everything paid, **Due now** says that nothing is due and the finished installments are linked.
4. A year with 12 months of long amounts stays readable at 360 px: the bars scroll sideways inside the panel, starting at the current month; the page itself never scrolls sideways.
5. Works at 360, 768 and 1280 px, in both themes and languages, with AZN, CHF and JPY, and with an amount left of 1,234,567.89 (manual check).
6. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p) screens "Dashboard", "First installment" and "All paid"; read the current version before building.
- **Decision 1 — no confirmation before marking everything in Due now.** The button names the sum, the list is in sight, and **Undo** repairs a wrong click. The server never refuses it for the order: an installment's overdue and current months are always its oldest unpaid ones.
- **Decision 2 — the bars scroll when they don't fit.** The mockup's sample year has six months. Twelve exact amounts don't fit side by side on a phone, and rounding money to make them fit would be worse.
- **Decision 3 — the large amount shrinks to fit** its panel by its number of characters, so a long amount or currency code never breaks or overflows.
- **Panel colors** become roles in the theme (`--pf-hero…`), the same in light and dark, because the details and home pages use the same panel later.
- **Reuse:** the tabs' rule (`isListed`) for the five amounts, `useSetPaymentsPaid` for marking and undo, and the progress ring from **Payments**.
- **Texts.** English from the mockup, Azerbaijani proposed by Claude; these are all of them, for Murad's check:

| Where | English | Azerbaijani |
|---|---|---|
| Panel | Left to pay | Qalan məbləğ |
| Panel | 2,139.95 of 4,559.88 ₼ paid | 2 139,95 / 4 559,88 ₼ ödənilib |
| Panel | All payments in 2026 | Bütün ödənişlər, 2026 |
| Arrows | Previous year / Next year | Əvvəlki il / Növbəti il |
| Section | Due now | İndi ödənilməli |
| Row | Overdue since 5 Nov 2026 | Gecikib: 5 noy 2026 |
| Row | Due 5 Dec 2026 | Ödəniş tarixi: 5 dek 2026 |
| Nothing due | Nothing is due this month. | Bu ay ödəniləcək heç nə qalmayıb. |
| Section | Installments | Taksitlər |
| Link | See all | Hamısına bax |
| Link | 2 finished | 2 bitmiş |
| First page | Add your first installment | İlk taksitinizi əlavə edin |
| First page | Enter what you bought, the total and the number of months. You will see here what is left and what to pay next. | Nə aldığınızı, ümumi məbləği və ayların sayını yazın. Nə qədər qaldığını və növbəti ödənişi burada görəcəksiniz. |

- **Rollback:** web only. Promote the previous Vercel deployment and revert the merge.

## Tasks
- [x] T1 Web: the new dashboard with its empty states; the old cards and charts removed. Read the current mockup first.
- [x] T2 Update the feature files in `product/` (dashboard), [`architecture.md`](../architecture.md), the smoke test and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The rule behind the Payments tabs also gives the dashboard its five amounts, so the two can't disagree.
- All the texts were in the spec's table, as the retro of [spec 013](013-payments-page.md) asked.
- Every number on the page was compared with one computed from the API's data, and **Undo** with a copy of the payments from before.

**Changed on purpose**
- The bars scroll when a year doesn't fit; the mockup shows only six months.
- The large amount shrinks to fit its panel, so 1,234,567.89 with a currency code stays on one line on a phone.

**Surprises**
- The product docs still warned about a date bug that [spec 006](006-dates-and-money.md) had fixed; the sentence is gone.

**Next time**
- Read the whole feature file when a spec changes it, not only the part about the change.
- Next on the roadmap: the installment details, then the form, then home, login, sign-up and "not found".
