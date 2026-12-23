# Payments (`US-PAY`)

A **payment** is one monthly part of an installment. It is either paid or not paid. There are no partial payments.

## US-PAY-01 Mark payments as paid
As a user, I can select one or more unpaid payments and mark them as paid in one step.
- I select payments with the checkbox on each row. **Select all** above the cards selects every payment of the tab, and **Select all** in a card the listed payments of that installment (shown from two payments up). When all are selected it becomes **Clear**.
- A closed card hides some of its payments, but **Select all** takes them too. The card then says so: "6 more payments, selected", or "6 more payments, 2 selected" when only some are. *(Since [spec 022](../specs/022-simpler-payments.md).)*
- Payments are paid **in order**, month by month (since [spec 007](../specs/007-ordered-payments.md)). Ticking a month also ticks the earlier unpaid months of that installment that the page lists; unticking a month also unticks the later ones.
- **Blocked payments:** a tab can list a month while an earlier one is still unpaid, e.g. December while October is open. Such a payment has no checkbox and says "Mark October as paid first", with a link to where that can be done. *(Since [spec 013](../specs/013-payments-page.md).)*
- The **Mark as paid** button shows the total of the selected payments. It is disabled until something is selected.
- On success I see "3 payments marked as paid." with **Undo** for 10 seconds, which marks exactly those payments as unpaid again *(since [spec 013](../specs/013-payments-page.md))*. The selection is cleared, and each payment gets **today** as its paid date (set by the server).
- Marking a payment that is already paid as paid changes nothing: it keeps its first paid date. So a double-click, a retry or a second open tab cannot undo it (since [spec 005](../specs/005-payment-state.md)).
- If a selected payment no longer exists (for example, its installment was deleted in another tab), nothing is changed and I see "Some selected payments no longer exist. Reload the page and try again."
- With nothing left to pay in the chosen month, **By month** shows neither **Select all** nor **Mark as paid**.
- Available on the **Unpaid** and **By month** tabs, and in the **Remaining** list on an installment's details.

## US-PAY-02 Undo a payment
As a user, I can mark paid payments as unpaid again, for example after a mistake.
- Same selection as [US-PAY-01](payments.md#us-pay-01-mark-payments-as-paid), in reverse: payments are marked as unpaid from the latest paid month back. Ticking a paid month also ticks the later paid months; unticking a month also unticks the earlier ones. The button is **Mark as unpaid**.
- On success I see "3 payments marked as unpaid." and the paid date is removed. There is no **Undo** here: marking again sets today as the paid date, not the original one.
- Marking a payment that is already unpaid as unpaid changes nothing. A missing payment shows the same message as in [US-PAY-01](payments.md#us-pay-01-mark-payments-as-paid).
- Available on the **Paid** tab and in the **Paid** list on an installment's details.

## US-PAY-03 See when I paid
As a user, I can see the paid date of each paid payment ("Paid: 5 Mar 2026").

## Rules
- The paid date is always the moment I click. I cannot record a payment made on another day.
- Paid payments are locked when editing an installment (see [US-INST-04](installments.md#us-inst-04-edit-an-installment)).
- In each installment, the paid payments are always its first months. The server refuses anything else: "Payments are marked as paid or unpaid in order, month by month." The app does not offer such a selection, so this shows only when the payments changed elsewhere in the meantime.

## Known bugs
None known right now. The card header checkbox bug was fixed in [spec 007](../specs/007-ordered-payments.md).

## Screens
- **Payments** has one card per installment in each tab. On **Unpaid** and **Paid** it shows only the nearest payments until I open it (see [US-DASH-02](dashboard.md#us-dash-02-jump-to-a-filtered-list)). Unpaid payments of earlier months say **Overdue**, those of the current month **Due now**. See [Dashboard and filters](dashboard.md).
- An installment's details have two cards, **Remaining** and **Paid**, each with **Select all** and its action button. See [US-INST-03](installments.md#us-inst-03-see-one-installment).
