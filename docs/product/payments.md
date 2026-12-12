# Payments (`US-PAY`)

A **payment** is one monthly part of an installment. It is either paid or not paid. There are no partial payments.

## US-PAY-01 Mark payments as paid
As a user, I can select one or more unpaid payments and mark them as paid in one step.
- I select payments with the checkbox on each row. **ALL** selects every payment on the page, and **Select all** in a card selects the listed payments of that installment (shown from two payments up).
- Payments are paid **in order**, month by month (since [spec 007](../specs/007-ordered-payments.md)). Ticking a month also ticks the earlier unpaid months of that installment that the page lists; unticking a month also unticks the later ones.
- The **COMPLETE** button shows the total of the selected payments. It is disabled until something is selected.
- On success I see "Payments completed successfully.", the selection is cleared, and each payment gets **today** as its paid date (set by the server).
- Completing a payment that is already paid changes nothing: it keeps its first paid date. So a double-click, a retry or a second open tab cannot undo it (since [spec 005](../specs/005-payment-state.md)).
- If a selected payment no longer exists (for example, its installment was deleted in another tab), nothing is changed and I see "Some selected payments no longer exist. Reload the page and try again."
- Available on the **Overdue**, **This month** and **Remaining** pages, and in the **Remaining** list on an installment's details.

## US-PAY-02 Undo a payment
As a user, I can mark paid payments as unpaid again, for example after a mistake.
- Same selection as [US-PAY-01](payments.md#us-pay-01-mark-payments-as-paid), in reverse: payments are cancelled from the latest paid month back. Ticking a paid month also ticks the later paid months; unticking a month also unticks the earlier ones. The button is **CANCEL**.
- On success I see "Payments cancelled successfully." and the paid date is removed.
- Cancelling a payment that is already unpaid changes nothing. A missing payment shows the same message as in [US-PAY-01](payments.md#us-pay-01-mark-payments-as-paid).
- Available on the **Paid** page and in the **Paid** list on an installment's details.

## US-PAY-03 See when I paid
As a user, I can see the paid date of each paid payment ("Paid: 5 Mar, 2026").

## Rules
- The paid date is always the moment I click. I cannot record a payment made on another day.
- Paid payments are locked when editing an installment (see [US-INST-04](installments.md#us-inst-04-edit-an-installment)).
- In each installment, the paid payments are always its first months. The server refuses anything else: "Payments must be paid and cancelled in order, month by month." This also shows on **This month** when an earlier (overdue) month of the same installment is still unpaid: pay that one first, on **Overdue**.

## Known bugs
None known right now. The card header checkbox bug was fixed in [spec 007](../specs/007-ordered-payments.md).

## Screens
- The pages **Overdue**, **This month**, **Remaining** and **Paid** show one card per installment, each with its matching payments as rows. See [Dashboard and filters](dashboard.md).
- An installment's details have two cards, **Paid** and **Remaining**, each with **ALL** and its action button. See [US-INST-03](installments.md#us-inst-03-see-one-installment).
