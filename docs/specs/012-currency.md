# 012 — Currency

**Status:** done · **Goal:** G3 · **Affects:** libs, api, web · **Stories:** adds US-PREF-03 (choose my currency) to [preferences](../product/preferences.md); changes the amount rule in [installments](../product/installments.md#rules)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
Every amount is in manats, and the sign is fixed in the web app. Someone who pays in another currency can't use PayFlow without reading the wrong sign everywhere. [Spec 011](011-design-system.md) prepared this: all amounts go through one `formatAmount` that already takes a currency, always AZN for now.

## What
- **One currency per account** (Murad, 2026-12-12), saved on the user in the database. Every device of the account shows the same one.
- **Every national currency in ISO 4217** (Murad, 2026-12-12), 155 codes. Fund, metal and test codes (e.g. `XDR`, `XAU`, `XTS`) are left out: nobody pays installments in them. New accounts and today's accounts have AZN.
- **A Currency control in the account menu**, between **Language** and **Theme**, only when logged in. Each option shows the code and the sign, e.g. "AZN ₼", or only the code when there is no sign, e.g. "CHF". Codes need no translation (Murad, 2026-12-12). AZN, USD, EUR, TRY, GBP and GEL come first, then all the others by code.
- **Only the sign changes; amounts are not converted** (Murad, 2026-12-12). Because that can be misread, a dialog says so before the change, with one of the user's own totals as the example: "Only the sign changes, amounts are not converted: 2,399.88 ₼ will show as $2,399.88."
- **No dialog when nothing can be misread:** without installments, or when the amounts look the same after the change (USD and CAD are both `$`), the currency changes at once.
- **After the change** every amount, amount field and message with an amount uses the new sign without a reload, and a notification confirms it. If saving fails, the old currency stays and an error shows.
- **Currencies without cents** (e.g. JPY, KRW): whole amounts show without decimals (`¥1,200`), and the schedule is split into whole units. Amounts that already have cents keep showing them, because nothing is converted.

**Not included:** converting amounts or exchange rates; a currency per installment; choosing the currency at sign-up; a third decimal for the few currencies that have one (e.g. KWD), which are kept with 2; currency names; the rest of the mockup's add form and dashboard (013+); guessing the currency from the language or the country.

## Done when
1. `PATCH /api/auth/me` with `{ "currency": "USD" }` answers `200` with the user, and `GET /api/auth/me`, a new login and a second device then show `USD` (API tests).
2. A missing, unknown or non-text currency answers `400 CURRENCY_INVALID` and changes nothing; both routes without a login answer `401` (API tests).
3. A user saved before this spec, without a currency, reads as `AZN`, with no database migration (API test).
4. Changing the currency leaves every stored installment and payment exactly as it was (API test).
5. In the web app, a change shows on every page in both languages, survives a reload, and shows on another logged-in device after a reload (manual check).
6. With installments the dialog appears, and **Cancel** changes nothing; without installments there is no dialog (manual check).
7. Every sign in the list is drawn by one of the app's two fonts (a script over the list and the font files).
8. 1,000 JPY over 3 months gives 333, 333 and 334; 1,000 AZN still gives 333.33, 333.33 and 333.34 (library tests).
9. `grep -rn "₼" apps/web/src` finds no sign written into a component or a text.
10. The [smoke test](../smoke-test.md) passes on production.

## How
- **Shared list:** `CURRENCIES` (code and sign) and `hasCents` in `@payflow/schemas`, with a `currencySchema` and a `Currency` type, checked against the ISO 4217 table (as published on Wikipedia). The API validates with it and the web app builds its menu and signs from it, so the two can't differ. The browser's own list (`Intl`) is not used: it differs between browsers and versions and contains currencies that no longer exist.
- **Storage:** `currency` on the user model, an enum with the default `AZN`. Mongoose fills the default when it reads an older user, so production needs no migration.
- **API:** `GET /api/auth/me` and `PATCH /api/auth/me` answer `{ _id, username, currency }`; login and sign-up answer the same body. The path is already used by `DELETE /api/auth/me`.
- **Why `GET /me`:** the web app keeps the user in `localStorage` and does not ask for it again. Without this request, people who are already logged in would have no currency, and a change on one device would never reach another. The app asks once at start, shows the stored currency meanwhile (AZN if there is none), and updates it from the answer. Nobody has to log in again.
- **Web state:** the currency is part of the stored user in the auth slice, updated by login, sign-up, `GET /me` and `PATCH /me`. `useFormatAmount` and `AmountInput` read it there, so no page passes it along.
- **Where the sign goes**, as in the mockup: in English before the number (`$2,399.88`), except the manat (`2,399.88 ₼`); in Azerbaijani always after it (`2 399,88 $`). A sign or code that ends in a letter gets a space (`CHF 2,399.88`). Amount fields follow the same rule.
- **A second, tiny font for the signs.** Onest has no glyph for `₾ ₹ ₩ ₪ ₫ ₱ ₦ ₡ ₲ ₭ ₮ ₵`, so browsers would take them from a system font that looks different on each device. Inter has all twelve in every weight and looks close to Onest (tried on a test page). A subset with only these signs is 4 KB; it is kept in the repo with its license (SIL Open Font License) and the command that made it, and listed after Onest in `fontFamily`. The browser downloads it only when a page shows one of these signs.
- **Six currencies show their code instead of a sign:** AFN, AMD, BDT, KGS, KHR and THB. Their signs are in neither font (most belong to another script, and the Afghan one is written right to left, which would mix up the amount). About 54 currencies have no sign of their own and show the code too.
- **Shared signs:** about 30 currencies use `$`, and a few share `£`, `¥` or `kr`. An account has one currency, so amounts keep the plain sign, as people write it at home; the menu shows the code next to it.
- **The menu is the browser's own select**, as in the mockup. Phones open their system picker, and on a computer typing "US" jumps to USD, because each option starts with the code. So a list of 155 needs no search field of its own.
- **Decimals:** the API keeps its rule of at most 2 decimals for every currency, so changing the currency never makes a stored amount invalid. Only showing amounts and splitting a total look at the currency: with a currency without cents and a whole total of at least 1 per payment, `splitAmount` and the edit form's rebuild use whole units.
- **Why not per installment:** the dashboard adds all installments up, and a sum of manats and dollars means nothing without exchange rates.
- **Texts**, English from the mockup, Azerbaijani proposed by Claude and confirmed with the spec (Murad, 2026-12-12):

| Where | English | Azerbaijani |
|---|---|---|
| Menu label | Currency | Valyuta |
| Dialog title | Change currency to USD? | Valyuta dəyişdirilsin: USD? |
| Dialog text | Only the sign changes, amounts are not converted: 2,399.88 ₼ will show as $2,399.88. | Yalnız işarə dəyişir, məbləğlər çevrilmir: 2 399,88 ₼ əvəzinə 2 399,88 $ görünəcək. |
| Dialog buttons | Cancel / Change | Ləğv et / Dəyiş |
| Success | Currency changed to USD. | Valyuta dəyişdirildi: USD. |
| Error | The currency could not be changed. | Valyutanı dəyişmək mümkün olmadı. |

- **Tests first** for the API, as in specs 005–010.
- **Rollout:** the API first (T1), then the web app (T2). The old web app ignores the new field, so nothing breaks in between.
- **Rollback:** promote the previous Vercel deployment and revert T2; amounts show the manat again and the saved choice stays unused. T1 can stay or be reverted on its own.

## Tasks
- [x] T1 Library and API: `CURRENCIES` (ISO 4217), `currencySchema` and `CURRENCY_INVALID` (with en and az texts); splitting in whole units for currencies without cents; `currency` on the user; `GET` and `PATCH /api/auth/me`; login and sign-up answer the currency; Swagger. Tests first.
- [x] T2 Web: the font for the signs; load the user at start; currency in `useFormatAmount`, `AmountInput` and the schedule of the add and edit forms; the **Currency** control, the dialog and the notifications in the account menu. Read the current mockup first. Manual check at 360, 768 and 1280 px, in both languages and themes, with AZN, USD, JPY, CHF and INR.
- [x] T3 Update the feature files in `product/` (US-PREF-03, installment rules, account menu), [`architecture.md`](../architecture.md) (API table, entities, amounts) and `roadmap.md`; add a currency step to the smoke test and run it; set status to `done`.

## Retro

**Went well**
- [Spec 011](011-design-system.md) had put every amount behind one `formatAmount`, so no page had to change for the new sign.
- Questions during the spec review changed the plan before any code: codes instead of names, then every ISO 4217 currency instead of six.
- The development database was reachable again, so the web app was checked against the real API before the smoke test.

**Changed on purpose**
- All 155 national currencies (Murad), with a small second font for the signs Onest lacks, and the code where no font has the sign.
- Splitting falls back to cents when the total is smaller than the number of payments, because whole amounts would give payments of 0, which the API refuses.

**Surprises**
- The selected language and theme in the account menu were white on white in dark mode since 011/T4. It was visible in earlier check screenshots and was mistaken for an animation. Fixed in T2.
- Amounts with a code (`CHF 1,200.00`) are longer than any amount before and overflowed the dashboard's month tiles on tablets.
- The first count of currencies was 154: `SVC` was missing until the list was compared with a published table.

**Next time**
- Check contrast in dark mode by reading the computed colors, not only by looking at a screenshot.
- Next on the roadmap: 013+ (page redesigns).
