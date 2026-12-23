# Installments (`US-INST`)

An **installment** is one purchase paid over several months: a title, a total amount and a schedule of monthly payments. One month of it is a **payment**.

## US-INST-01 Add an installment
As a user, I can add an installment, and the app creates the monthly schedule for me.
- I enter a **title**, a **total amount**, a **start date** (default: the 1st of next month) and the **number of months** (default: 1).
- The schedule appears as I type: one payment per month, on the same day of the month as the start date.
- The total is split evenly, rounded down to the cent, and the leftover cents go to the **last** payment. Example: 100 ₼ over 3 months gives 33.33, 33.33 and 33.34. In a currency without cents, a whole total is split into whole amounts: ¥1,000 gives 333, 333 and 334.
- I can choose **labels**, or create them (see [US-LABEL-02](labels.md#us-label-02-label-an-installment)).
- I can change each payment's amount, and its date within the same month.
- I can only save if the payments add up exactly to the total. While they don't, I see "Monthly payments add up to X, but the total is Y." above them. *(Checked while typing since [spec 016](../specs/016-installment-form.md).)*
- On success I am taken to the installment's details. **Cancel** leaves without saving, to the **All** tab of **Payments**.

## US-INST-02 See all my installments
As a user, I can see all my installments as cards, newest first, in the **All** tab of **Payments**.
- Each card shows the title, its progress ("5 of 12 paid", with a ring) and the total amount. Installments with every payment paid are in their own group, **Finished**, at the end. *(Since [spec 013](../specs/013-payments-page.md).)*
- Above the cards is the **Total**: the full price of the installments shown, so it follows the label filter. *(Since [spec 022](../specs/022-simpler-payments.md).)*
- Clicking a card's title opens its details.
- With no installments, I see "No installments yet".

## US-INST-03 See one installment
As a user, I can open an installment and see what is left of it. *(New layout since [spec 015](../specs/015-installment-details.md).)*
- A teal panel shows the title, the amount left, the total amount, the start date and how many payments are paid ("5/12").
- Below it are its **Labels**, which I can change right there (see [US-LABEL-02](labels.md#us-label-02-label-an-installment)).
- Then come two lists: **Remaining** and **Paid** payments (see [Payments](payments.md)).
- It has a Back button to the **All** tab, **Edit** and **Delete**.
- An address without an installment says "Installment not found".

## US-INST-04 Edit an installment
As a user, I can change an installment's title, labels, total amount and number of months.
- The first date cannot be changed; the form says so.
- Paid payments are locked: their date and amount cannot be changed, they cannot be removed, and editing cannot mark a payment paid or unpaid. The server enforces this ("Paid payments cannot be changed.") and keeps each paid date as stored (since [spec 005](../specs/005-payment-state.md)).
- Changing the total or the number of months rebuilds the **unpaid** payments: the remaining amount is split evenly over the remaining months, using the same rounding as [US-INST-01](installments.md#us-inst-01-add-an-installment). The paid payments are the first months (they are paid in order, see [US-PAY-01](payments.md#us-pay-01-mark-payments-as-paid)) and stay as they are; unpaid payments keep their IDs. Opening the form without changing the total or the number of months keeps the schedule as saved, including amounts set by hand.
- The number of months cannot be lower than the number of paid payments; the error shows at once.
- **Cancel** leaves without saving, back to the installment.
- If the installment changed after I opened the form (for example, a payment was marked as paid in another browser tab), saving changes nothing and I see "This installment was changed elsewhere. Reload the page and try again."

## US-INST-05 Delete an installment
As a user, I can delete an installment with all its payments.
- A dialog asks "Delete Phone?", with the installment's title, and says "This removes it with all its monthly payments. It cannot be undone."
- On success I am taken to the **All** tab of **Payments**.

## Rules
| Field | Rule |
|---|---|
| Title | 3–50 characters, counted and saved without the spaces around it |
| Total amount | More than 0, at most 2 decimals, in the account's currency ([US-PREF-03](preferences.md#us-pref-03-choose-my-currency)) |
| Number of months | Whole number, at least 1, no upper limit |
| Dates | A real calendar day as `YYYY-MM-DD` (`2026-02-30` is rejected); shown as the same day in every time zone |
| Monthly payments | Count equals the number of months, each amount has at most 2 decimals, and the sum equals the total exactly (no rounding errors) |

Since [spec 006](../specs/006-dates-and-money.md), the app and the server check all of these the same way.

## Screens
| Screen | Route | Title shown in the app |
|---|---|---|
| All installments | `/payments/all` | "Payments", tab **All** |
| Add | `/payments/add` | "Add installment" |
| Details | `/payments/details/:id` | The installment's title |
| Edit | `/payments/edit/:id` | "Edit installment" |

- Add and Edit use the same form: the fields with **Save** and **Cancel** in one panel, and the schedule as rows of date and amount in another, side by side on larger screens.
