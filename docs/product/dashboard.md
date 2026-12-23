# Dashboard and filters (`US-DASH`)

The **Dashboard** (`/payments`) shows totals and links to the tabs of the **Payments** page. Everything is calculated in the browser from all of the user's installments.

## US-DASH-01 See my totals
As a user, I can see at a glance how much I have left to pay. *(New layout since [spec 014](../specs/014-dashboard.md).)*
- A teal panel shows **Left to pay**: the sum of all unpaid payments of all installments. Below it, how much is paid of the total.
- **Almost finished** shows the 3 unfinished installments with the highest paid share, each with its progress and what is left of it. When equal, the one with less left comes first. **See all (7)**, with the number of unfinished ones, and the number of finished ones open the **All** tab. *(Since [spec 022](../specs/022-simpler-payments.md); before, it listed all unfinished ones.)*
- **By label** shows what is left per label (see [US-LABEL-04](labels.md#us-label-04-see-what-is-left-per-label)).

## US-DASH-02 Jump to a filtered list
As a user, I can open a list of exactly the payments I care about.
- The dashboard has five cards that open a tab of **Payments**, each showing its amount and its share of the total in whole percent:

| Card | Its amount | Opens |
|---|---|---|
| Overdue | Unpaid payments from **previous** months | **Unpaid** (`/payments/remaining`), where they come first |
| This month | Unpaid payments of this month | **By month** (`/payments/current`) |
| Unpaid | All unpaid payments | **Unpaid** (`/payments/remaining`) |
| Paid | All paid payments | **Paid** (`/payments/paid`) |
| All | All payments | **All** (`/payments/all`, see [US-INST-02](installments.md#us-inst-02-see-all-my-installments)) |

- The **Overdue** card is hidden when nothing is overdue.
- **Payments** is one page with four tabs: **All**, which the menu opens, **Unpaid**, **By month** and **Paid**. Each tab has its own address. The address of the former **Overdue** tab opens **Unpaid**. *(Since [spec 022](../specs/022-simpler-payments.md); before, there were five tabs.)*
- A tab shows the total of its payments and one card per installment: its progress ("5 of 12 paid"), the sum and, except on **All**, the matching payments as rows. From here I can mark payments as paid or unpaid (see [Payments](payments.md)).
- On **Unpaid** a card shows the overdue payments and the next one, on **Paid** the latest one. **6 more payments** opens the rest, **Show fewer** closes it. The cards are in the order of the first payment they show: the oldest first on **Unpaid**, the latest first on **Paid**. *(Since [spec 022](../specs/022-simpler-payments.md).)*
- Above the list I can filter by label (see [US-LABEL-03](labels.md#us-label-03-filter-payments-by-label)).
- An empty tab says so, e.g. "All caught up".

## US-DASH-03 Look at another month
As a user, on **By month** I can pick a month and see all its payments.
- Unpaid payments come first. Paid ones have a check mark and their paid date and can't be selected. *(Since [spec 022](../specs/022-simpler-payments.md); before, the tab was named **This month** and listed only unpaid ones.)*
- Arrows go one month back or forward, and a month picker goes to any month. They cover the months from my first to my last payment, and the current month.
- The month is part of the address, so it survives a reload and the Back button. *(Since [spec 013](../specs/013-payments-page.md).)*

## US-DASH-04 See payments per month
As a user, I can see how much there is to pay in each month of a year.
- The teal panel has one bar per month that has payments, with the total of **all** payments in it, paid and unpaid. The current month is white.
- Arrows switch between the years that have payments. It starts at the year closest to today.
- When the months don't all fit, the bars scroll sideways, starting at the current month.

## US-DASH-05 Pay what is due
As a user, I can mark everything that is due as paid in one step. *(Added in [spec 014](../specs/014-dashboard.md).)*
- **Due now** lists the unpaid payments of earlier months and of this month, of all installments, oldest first. A row opens its installment.
- **Mark as paid**, with the sum, marks all of them. The message has **Undo** for 10 seconds, as in [US-PAY-01](payments.md#us-pay-01-mark-payments-as-paid).
- When there are none, it says "Nothing is due this month."

## US-DASH-06 Start with nothing
As a new user, I see what to do first: a message and an **Add installment** button instead of a dashboard of zeros. *(Added in [spec 014](../specs/014-dashboard.md).)*

## Rules
- "Overdue" means **before the current month**. A payment due earlier this month but not yet paid counts as "this month", not overdue.
- "This month" is the current month in the browser's local time.

## Known bugs
None known right now.

## Other pages
- **Home** (`/`): what PayFlow does in one sentence, **Get started** (opens Sign up, or the dashboard when logged in) and **View other projects** (an external link to the author's site). *(New layout since [spec 017](../specs/017-home-and-login.md).)*
- **Not found** (any unknown address): "404", "Nothing to see here" and a button back to Home.
