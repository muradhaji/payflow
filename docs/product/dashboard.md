# Dashboard and filters (`US-DASH`)

The **Dashboard** (`/payments`) shows totals and links to the tabs of the **Payments** page. Everything is calculated in the browser from all of the user's installments.

## US-DASH-01 See my totals
As a user, I can see how much I owe in total, how much I have paid and how much remains.
- A card shows the **TOTAL**, with a bar split into **PAID** and **REMAINING**, each with its amount and percentage.
- The total is the sum of all payments of all installments.

## US-DASH-02 Jump to a filtered list
As a user, I can open a list of exactly the payments I care about.
- The dashboard has one card per filter, each showing its amount and its share of the total:

| Card | Tab of **Payments** | Shows |
|---|---|---|
| OVERDUE | `/payments/overdue` | Unpaid payments from **previous** months |
| THIS MONTH | `/payments/current` | Unpaid payments in the selected month (default: this month) |
| UNPAID | `/payments/remaining` | All unpaid payments |
| PAID | `/payments/paid` | All paid payments |
| ALL | `/payments/all` | All installments (see [US-INST-02](installments.md#us-inst-02-see-all-my-installments)) |

- The **OVERDUE** card is hidden when nothing is overdue.
- **Payments** is one page with five tabs: **Overdue**, **This month**, **Unpaid**, **Paid** and **All**. Each tab has its own address. *(Since [spec 013](../specs/013-payments-page.md); before, they were five pages.)*
- A tab shows the total of its payments and one card per installment: its progress ("5 of 12 paid"), the sum and the matching payments as rows. From here I can mark payments as paid or unpaid (see [Payments](payments.md)).
- An empty tab says so, e.g. "All caught up".

## US-DASH-03 Look at another month
As a user, on **THIS MONTH** I can pick another month and see its unpaid payments.
- Arrows go one month back or forward, and a month picker goes to any month. They cover the months from my first to my last payment, and the current month.
- The month is part of the address, so it survives a reload and the Back button. *(Since [spec 013](../specs/013-payments-page.md).)*

## US-DASH-04 See payments per month
As a user, I can see how much is due in each month of a year.
- One tile per month that has payments, showing the month and the total of **all** payments in it, paid and unpaid.
- Arrows switch between the years that have payments. It starts at the year closest to today.
- A year without payments shows "No payments in 2027."

## Rules
- "Overdue" means **before the current month**. A payment due earlier this month but not yet paid counts as "this month", not overdue.
- Months are compared in the browser's local time, so the date bug in [Installments](installments.md#rules) can move a payment into the previous month.

## Known bugs
- **(bug)** The tab is named "This month" but can show any month.
- **(bug)** The monthly tiles mix paid and unpaid amounts, so they don't show what is still due in a month.

## Other pages
- **Home** (`/`): a short intro, **Get started** (goes to Sign up) and **View other projects** (an external link to the author's site).
- **Not found** (any unknown address): "Nothing to see here" with a button back to Home.
