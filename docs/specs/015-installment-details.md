# 015 — Installment details

**Status:** done · **Goal:** G3 · **Affects:** web · **Stories:** changes [US-INST-03](../product/installments.md#us-inst-03-see-one-installment) and [US-INST-05](../product/installments.md#us-inst-05-delete-an-installment)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- The page leads with the words "Installment details"; which installment it is, and what is left of it, come small and later.
- **Paid** stands above **Remaining**, so on a phone the next payment of a long installment is far down the page.
- It shows things nobody needs: the usual monthly amount, and when the record was created and updated (dropped by Murad, [spec 011](011-design-system.md#the-approved-design)).

## What
- **The blue panel**, as on the [dashboard](014-dashboard.md): the title, the amount **left**, the total, the start date, and a ring with the number of paid payments ("5/12").
- **Above it:** a round Back button to the **All** tab, **Edit** and **Delete**. The breadcrumbs and the page title go.
- **Remaining** first, then **Paid**; side by side from 768 px. Selecting, marking and **Undo** work as today.
- **The delete dialog** names the installment in its title, and its button says **Delete** instead of "Confirm".
- **An unknown address** says that the installment was not found.
- **Dropped:** the monthly amount, **Created** and **Updated**, the PAID / ACTIVE badge and the slider.

**Not included:** the form (016); the delete account dialog (017, with the login pages); API changes.

## Done when
1. The amount left, the total and the number of paid payments equal those computed from the API's data, before and after marking a payment.
2. Back, **Edit** and **Delete** work; deleting leads to the **All** tab; an unknown id shows "Installment not found" with the Back button.
3. Works at 360, 768 and 1280 px, in both themes and languages, with a long title, 1,234,567.89 and CHF (manual check).
4. The dashboard looks and works as before: it shares the panel.
5. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p) screens "Installment details" and "Delete"; read the current version before building.
- **One panel for both pages:** the blue panel and its shrinking amount move from the dashboard to `components/common/Hero/`.
- **Decision 1 — Back goes to All**, as in the mockup, not to the page before: it is predictable, also when the address was opened directly. The browser's Back button still returns to where the user was.
- **Decision 2 — "Starts" or "Started":** the mockup only has "Started", which is wrong for a first payment in the future.
- **Texts.** English from the mockup, Azerbaijani proposed by Claude; these are all of them, for Murad's check:

| Where | English | Azerbaijani |
|---|---|---|
| Back button | Back to payments | Ödənişlərə qayıt |
| Panel | left of 2,399.88 ₼ | qalıb, ümumi məbləğ 2 399,88 ₼ |
| Panel | Started 5 Jul 2026 / Starts 5 Jan 2027 | Başlama tarixi: 5 iyl 2026 |
| Ring, for screen readers | 5 of 12 paid | 5/12 ödənilib |
| Not found | Installment not found | Taksit tapılmadı |
| Not found | It may have been deleted. | Ola bilsin, silinib. |
| Dialog title | Delete Phone? | Phone silinsin? |
| Dialog text | This removes it with all its monthly payments. It cannot be undone. | Taksit bütün aylıq ödənişləri ilə birlikdə silinəcək. Bunu geri qaytarmaq mümkün deyil. |
| Dialog buttons | Cancel / Delete | Ləğv et / Sil |

- **Rollback:** web only. Promote the previous Vercel deployment and revert the merge.

## Tasks
- [x] T1 Web: the shared panel and the new details page with its dialog. Read the current mockup first.
- [x] T2 Update the feature files in `product/` (installments), [`architecture.md`](../architecture.md), the smoke test and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The blue panel moved from the dashboard to a shared component without changing the dashboard; the next pages can use it too.
- Testing with nothing paid showed a stray dot in every progress ring, also on the pages from specs 013 and 014; fixed for all.

**Changed on purpose**
- "Starts" instead of "Started" when the first payment is in the future.
- An unknown address says "Installment not found" instead of "No data available".

**Surprises**
- A long amount next to "Due now" was pushed over the edge of its row on tablets. The check for elements outside a panel did not see it, because it stayed inside the panel; a screenshot did.

**Next time**
- Keep both kinds of checks: measuring finds what a picture hides, and a picture finds what the measuring does not ask.
- Next on the roadmap: the add and edit form.
