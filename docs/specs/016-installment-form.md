# 016 — Add and edit form

**Status:** done · **Goal:** G3 · **Affects:** web · **Stories:** changes [US-INST-01](../product/installments.md#us-inst-01-add-an-installment) and [US-INST-04](../product/installments.md#us-inst-04-edit-an-installment)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- When the monthly payments don't add up, the user learns it only after pressing **Save**, from a message that disappears.
- The save button is at the top of the page, away from the last field, and there is no way to leave the form but the menu.
- **Add** and **Edit** are two copies of the same 400 lines, and they already behave differently in small ways.
- It is in the old layout; the approved design is ready ([spec 011](011-design-system.md#the-approved-design)).

## What
- **Two panels:** the fields with **Save** and **Cancel**, and the **Monthly payments** with the total above them. Side by side from 768 px.
- **The sum is checked while typing:** "Monthly payments add up to 2,300.00 ₼, but the total is 2,399.88 ₼." stands above the payments until it is right. Saving stays impossible until then.
- **Cancel** leaves without saving: from **Add** to the **All** tab, from **Edit** back to the installment.
- **Edit** says what is locked: "Paid months and the first date cannot be changed." Paid months look like text, not like fields.
- **An unknown installment** in **Edit** says "Installment not found", as on the [details page](015-installment-details.md).
- **Kept** (Murad, [spec 011](011-design-system.md#the-approved-design)): changing each month's amount, and its date within the same month; the first date and the paid months locked in **Edit**; every field's error messages.

**Not included:** an upper limit for the number of months; a warning when leaving with unsaved changes; API changes.

## Done when
1. Adding and editing send the same request bodies as today for the same input (compared in the browser).
2. Changing a month's amount shows the sum message at once; correcting it, or the total, removes it; **Save** with a wrong sum sends nothing.
3. In **Edit**, the first date and the paid months can't be changed; fewer months than are paid shows the error at once; changing the total rebuilds only the unpaid months.
4. Every field has a label that a screen reader announces, also each month's date and amount.
5. Works at 360, 768 and 1280 px, in both themes and languages, with 1,234,567.89, CHF and JPY (manual check).
6. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p) screens "Add", "Edit" and "Wrong sum"; read the current version before building.
- **One form component** for both pages: each page gives it the starting values, its rules, how to build the schedule, and what saving does.
- **Decision 1 — Edit's Cancel goes back to the installment**, not to **All** as in the mockup: that is where the user came from.
- **Decision 2 — the currency sign stays inside the total's field**, where the mockup has it in the label, because the sign's place depends on the language and the currency ([spec 012](012-currency.md)). The months' fields have no sign, as in the mockup.
- **Dates** in the form are written as in the lists ("5 Jul 2026") instead of "05-07-2026".
- **Texts.** English from the mockup, Azerbaijani proposed by Claude; these are all the new ones, for Murad's check. Placeholders and field errors stay as they are.

| Where | English | Azerbaijani |
|---|---|---|
| Field | Total amount | Ümumi məbləğ |
| Field | First payment | İlk ödəniş |
| Field | Number of months | Ayların sayı |
| Wrong sum | Monthly payments add up to 2,300.00 ₼, but the total is 2,399.88 ₼. | Aylıq ödənişlərin cəmi 2 300,00 ₼, ümumi məbləğ isə 2 399,88 ₼ təşkil edir. |
| Locked | Paid months and the first date cannot be changed. | Ödənilmiş ayları və ilk ödənişin tarixini dəyişmək olmaz. |
| Buttons | Save / Cancel | Yadda saxla / Ləğv et |
| For screen readers | Payment 3, date / Payment 3, amount | Ödəniş 3, tarix / Ödəniş 3, məbləğ |

- **Rollback:** web only. Promote the previous Vercel deployment and revert the merge.

## Tasks
- [x] T1 Web: one form for both pages in the new layout, with the sum checked while typing. Read the current mockup first.
- [x] T2 Update the feature files in `product/` (installments), [`architecture.md`](../architecture.md), the smoke test and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The requests of the old form were recorded before it was replaced, so "sends the same" was a comparison, not a guess.
- Two pages of about 400 lines each became one form and two short pages.

**Changed on purpose**
- **Cancel** in **Edit** goes back to the installment, not to **All** as in the mockup.
- Dates in the form are written as in the lists.

**Surprises**
- An amount ending in 0 after the decimal point (`262.50`) was refused as "not a number", in the old form too. (Found out in [spec 018](018-browser-tests.md): only when saving with Enter from inside the field; the **Save** button always worked.) Nobody had reported it; filling the amounts up to two decimals made it show in the first test.

**Next time**
- Type test amounts like a user would, with trailing zeros, not only amounts like 199.99.
- Next on the roadmap: home, login, sign-up and "not found", the last pages of the mockup.
