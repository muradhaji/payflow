# 022 — Simpler Payments page

**Status:** approved · **Goal:** G3 · **Affects:** web · **Stories:** changes [US-DASH-01](../product/dashboard.md#us-dash-01-see-my-totals), [US-DASH-02](../product/dashboard.md#us-dash-02-jump-to-a-filtered-list), [US-DASH-03](../product/dashboard.md#us-dash-03-look-at-another-month), [US-PAY-01](../product/payments.md#us-pay-01-mark-payments-as-paid), [US-PAY-02](../product/payments.md#us-pay-02-undo-a-payment) and [US-LABEL-03](../product/labels.md#us-label-03-filter-payments-by-label)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
With several installments, **Payments** is hard to use. **Unpaid** lists every payment of every installment: nine of them make a page of about 3,000 px on a computer and 4,500 px on a phone. The overdue payments and the next ones are lost in it. **This month** can show any month, so its name is wrong. The dashboard repeats the whole list of installments, and buttons, tabs and filters are larger than they need to be.

## What
- **Dashboard:** the **Installments** card becomes **Almost finished**: the 3 unfinished installments closest to their end, without labels. **See all (7)** gives the number of unfinished ones and opens **All**.
- **Tabs:** **All**, **Unpaid**, **By month** and **Paid**. **Payments** in the menu opens **All**. There is no **Overdue** tab: overdue payments come first in **Unpaid**.
- **All** stays an overview: progress and full price, nothing to tick. It gets the **Total** line the other tabs have, and it follows the label filter.
- **Unpaid:** a card shows its overdue payments and the next one. **6 more payments** opens the rest, **Show fewer** closes it. Cards are in order of their next payment, the oldest first.
- **Paid:** the same, with the latest payment shown and listed first.
- **By month** replaces **This month** and lists all payments of the month. Paid ones have a check mark and their paid date, no checkbox, and come after the unpaid ones.
- **Select all** still covers every payment of the tab, also those in closed cards. A closed card says so: **6 more payments, selected**.
- **Filters:** month and labels share one row on a computer and stay on two on a phone. **Manage labels** leaves this page; it is in the account menu and on the dashboard.
- **All pills are smaller**, in the whole app:

  | Pill | Computer | Phone |
  |---|---|---|
  | Main buttons (**Add installment**, **Save**) and those beside them | 40 px | 44 px |
  | Other buttons, label filters, arrows | 36 px | 40 px |
  | Tabs and the menu in the header | 32 px | 36 px |
  | Label chips on cards | 22 px | 22 px |
  | Buttons in the bottom bar | – | 44 px |

**Not included:** changes to the API or the database; other totals per label; sorting chosen by the user; the size of input fields, payment rows and dashboard cards; the **This month** card on the dashboard, which keeps its name and its amount.

## Done when
1. The dashboard shows at most 3 installments, the highest paid share first and, when equal, the smallest amount left first, without labels (browser test).
2. **Payments** in the menu opens **All**. `/payments/overdue`, for example from a bookmark, opens **Unpaid** and keeps the label filter. The dashboard's **Overdue** card opens **Unpaid** (browser test).
3. The **Total** on **All** is the full price of the listed installments and changes with the label filter (browser test).
4. An installment with 2 overdue and 5 later payments shows 3 rows and **4 more payments**; opened, it shows 7 (browser test).
5. **Select all** on **Unpaid** with closed cards marks every unpaid payment, and the amount on the button equals the **Total** (browser test).
6. **By month** shows paid and unpaid payments of the month, and its **Total** counts both. Paid ones can't be selected. With nothing left to pay in the month, **Select all** and **Mark as paid** are not shown (browser test).
7. A payment blocked by an earlier month links to **Unpaid** or to that month (browser test).
8. The pills have the sizes above, and on phones an area to tap of at least 44 px where nothing else is in the way (browser test for one of each kind).
9. Every page passes the accessibility checks in both themes, also with an open card (browser test).
10. Works at 360, 768 and 1280 px in both languages and themes (manual check).
11. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p#page-compact), page "Simpler Payments (proposal)", approved by Murad on 2026-12-24; read the current version before building. The other pages of the file show the older design.
- **Addresses stay** (`/payments/all`, `/payments/remaining`, `/payments/current?month=`, `/payments/paid`), so bookmarks and the Back button keep working. Only `/payments/overdue` goes; it redirects.
- **Tabs and dashboard cards are no longer the same list.** Today both come from `PAYMENT_TABS`. The dashboard keeps its 5 cards with their names, so it gets its own list, with **Overdue** pointing to **Unpaid**.
- **By month and the dashboard's This month card now differ:** the tab counts paid payments too, the card only what is still to pay. So the card needs its own rule instead of the tab's.
- **What a closed card hides is only hidden.** The selection keeps working on all payments of the tab. That is what lets **Select all** cover them, and why the closed card has to name them.
- **Payments in order** ([spec 007](007-ordered-payments.md)) still holds: a closed card always shows the first payments that can be marked (on **Paid**, the last one), so a tick never selects something hidden. Unticking can also untick hidden later ones; the text on the card changes with it.
- **Which cards are open** is kept while the tab is shown and not saved. Marking payments keeps them open.
- **In By month, a paid payment is not part of the selection.** Whether a card is blocked is decided from its unpaid payments only.
- **Sizes** are set once in the theme and used everywhere; today many components have their own numbers, some of which override the theme.
- **The area to tap** on phones is extended around the smaller pills without changing how they look, as the "Mark October as paid first" link does already.
- **By label** keeps its place on the dashboard while labels load, so the page does not jump.

### Texts
English from the mockup, Azerbaijani proposed by Claude and accepted with the spec (Murad, 2026-12-24):

| Where | English | Azerbaijani |
|---|---|---|
| Dashboard card | Almost finished | Bitməyə az qalıb |
| Its button | See all (7) | Hamısına bax (7) |
| Tab | By month | Ay üzrə |
| Closed card | 1 more payment / 6 more payments | Daha 1 ödəniş / Daha 6 ödəniş |
| Closed card, all hidden ones selected | 6 more payments, selected | Daha 6 ödəniş, seçilib |
| Closed card, some of them selected | 6 more payments, 2 selected | Daha 6 ödəniş, seçilib: 2 |
| Open card | Show fewer | Daha az göstər |

### Release
- **Rollout:** web only, one pull request per task. Each one can be released on its own.
- **Rollback:** promote the previous Vercel deployment and revert the merge. No data changes.

## Tasks
- [x] T1 Smaller pills in the whole app, sizes in the theme, larger area to tap on phones. Browser test.
- [x] T2 Dashboard: **Almost finished**, and space kept for **By label** while loading. Browser test.
- [x] T3 Tabs: the four tabs, **All** first, the redirect from `/payments/overdue`, the dashboard's own list of cards, **Total** on **All**, month and labels in one row, no **Manage labels**. Browser tests.
- [x] T4 **By month** with paid payments. Browser tests.
- [x] T5 Closed cards and their order on **Unpaid** and **Paid**, with the text about hidden selections. Browser tests.
- [ ] T6 Update [`dashboard.md`](../product/dashboard.md), [`payments.md`](../product/payments.md), [`labels.md`](../product/labels.md), [`installments.md`](../product/installments.md) and `roadmap.md`; run the smoke test; set status to `done`.
