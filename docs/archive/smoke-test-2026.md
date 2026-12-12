# Smoke test, the long version (until spec 017)

_Kept as history. Since [spec 018](../specs/018-browser-tests.md) browser tests do these steps on every pull request, and the [smoke test](../smoke-test.md) is a short look at production._

A manual check of the main user flows. Run it before the migration (baseline), after each deploy change, and at the end of the watch week.

Use a throwaway account: username `smoketest01`, with a password you keep in your password manager. Do not write the password here.

| # | Step | Expected result | Baseline (date: –) | After cutover (date: 2026-11-24) | After spec 004 (date: 2026-11-29) | After spec 005 (date: 2026-11-30) | After spec 006 (date: 2026-12-02) | After spec 007 (date: 2026-12-03) | After spec 008 (date: 2026-12-07) | After spec 009 (date: 2026-12-08) | After spec 010 (date: 2026-12-08) | After spec 011 (date: 2026-12-12) | After spec 012 (date: 2026-12-12) | After spec 013 (date: 2026-12-12) | After spec 014 (date: 2026-12-12) | After spec 015 (date: 2026-12-12) | After spec 016 (date: 2026-12-12) | After spec 017 (date: 2026-12-12) |
|---|---|---|---|---|---|---|---|---|---|---|---|---| --- | --- | --- | --- | --- | --- |
| 1 | Open the production site. The first request may take up to 60 s while the free Render API wakes up. | The home page loads | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 2 | Sign up as `smoketest01` | You are logged in and see the payments area | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 3 | Log out. Try to log in with a wrong password, then with the right one. While logged in, open `/signup` and the home page's **Get started**. | The wrong password shows a message in the form; login works; both open the dashboard | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 4 | Look at the dashboard of the new account | "Add your first installment" with a button that opens the form | – | – | – | – | – | – | – | – | – | – | – | – | passed | passed | passed | passed |
| 5 | Add an installment: title "Smoke test", 300 ₼, 3 months, start next month | The details page opens: 300 ₼ left, 0/3, and 3 payments of 100 ₼ each. | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 6 | Edit it: new title, amount 450. Change the first month to 150.50, then back to 150. | The schedule updates to 3 × 150 ₼; with 150.50 a message says that the sum is wrong, and it goes away again; after saving, the details page shows the new title | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 7 | Under **Remaining**, select one payment and press **Mark as paid** | A message with **Undo**; the payment appears under **Paid** with today's date | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 8 | Under **Paid**, select it and press **Mark as unpaid** | It goes back to **Remaining** | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 9 | Open **Payments** and each of its five tabs. In **Unpaid**, mark the first payment as paid and press **Undo**. Then go to the installment's second month in **This month**. | Every tab opens; **Undo** brings the payment back; the second month has no checkbox and links to the first | – | – | – | – | – | – | – | – | – | – | – | passed | passed | passed | passed | passed |
| 10 | Add a second installment: "Smoke due", 200 ₼, 2 months, start this month. On the dashboard, press **Mark as paid** in **Due now**, then **Undo**. | 100 ₼ is due; after **Mark as paid** nothing is due and the amount left is 100 lower; **Undo** brings both back | – | – | – | – | – | – | – | – | – | – | – | – | passed | passed | passed | passed |
| 11 | Switch the language az ↔ en and the theme between Auto, Light and Dark | The UI updates; nothing breaks | not run | passed | passed (the switcher label looks odd; older than spec 004, to be described by Murad) | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 12 | In the account menu, change the currency to USD and confirm, then reload. Change it back to AZN. | A dialog says that amounts are not converted; then every amount shows `$`, also after the reload | – | – | – | – | – | – | – | – | – | – | passed | passed | passed | passed | passed | passed |
| 13 | Delete both installments | They disappear from **All** | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |
| 14 | Delete the account (account menu, enter password) | You are logged out; logging in again fails | not run | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed | passed |

Notes on anything that failed already at baseline (so the migration is not blamed for it):

-
