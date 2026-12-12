# 012 — Currency

**Status:** draft · **Goal:** G3 · **Affects:** libs, api, web · **Stories:** adds US-PREF-03 (choose my currency) to [preferences](../product/preferences.md); changes the amount rule in [installments](../product/installments.md#rules)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
Every amount is in manats, and the sign is fixed in the web app. Someone who pays in another currency can't use PayFlow without reading the wrong sign everywhere. [Spec 011](011-design-system.md) prepared this: all amounts go through one `formatAmount` that already takes a currency, always AZN for now.

## What
- **One currency per account** (Murad, 2026-12-12), saved on the user in the database. Every device of the account shows the same one.
- **Six currencies**, as in the [approved mockup](011-design-system.md#the-approved-design): AZN, USD, EUR, TRY, GBP and GEL. New accounts and today's accounts have AZN.
- **A Currency control in the account menu**, between **Language** and **Theme**, only when logged in. Each option shows the sign, the name and the code, e.g. "₼ Azerbaijani manat (AZN)".
- **Only the sign changes; amounts are not converted** (Murad, 2026-12-12). Because that can be misread, a dialog says so before the change, with one of the user's own totals as the example: "Only the sign changes, amounts are not converted: 2,399.88 ₼ will show as $2,399.88."
- **No dialog without installments:** there is nothing to misread, so the currency changes at once.
- **After the change** every amount, amount field and message with an amount uses the new sign without a reload, and a notification confirms it. If saving fails, the old currency stays and an error shows.

**Not included:** converting amounts or exchange rates; a currency per installment; choosing the currency at sign-up; currencies without 2 decimals (e.g. JPY); the rest of the mockup's add form and dashboard (013+); guessing the currency from the language or the country.

## Done when
1. `PATCH /api/auth/me` with `{ "currency": "USD" }` answers `200` with the user, and `GET /api/auth/me`, a new login and a second device then show `USD` (API tests).
2. A missing, unknown or non-text currency answers `400 CURRENCY_INVALID` and changes nothing; both routes without a login answer `401` (API tests).
3. A user saved before this spec, without a currency, reads as `AZN`, with no database migration (API test).
4. Changing the currency leaves every stored installment and payment exactly as it was (API test).
5. In the web app, a change shows on every page in both languages, survives a reload, and shows on another logged-in device after a reload (manual check).
6. With installments the dialog appears, and **Cancel** changes nothing; without installments there is no dialog (manual check).
7. `grep -rn "₼" apps/web/src` finds no sign written into a component or a text.
8. The [smoke test](../smoke-test.md) passes on production.

## How
- **Shared list:** `CURRENCIES` (code and sign) in `@payflow/schemas`, with a `currencySchema` and a `Currency` type. The API validates with it and the web app builds its menu and signs from it, so the two can't differ. The signs come from this list instead of the browser's `Intl` data.
- **Storage:** `currency` on the user model, an enum with the default `AZN`. Mongoose fills the default when it reads an older user, so production needs no migration.
- **API:** `GET /api/auth/me` and `PATCH /api/auth/me` answer `{ _id, username, currency }`; login and sign-up answer the same body. The path is already used by `DELETE /api/auth/me`.
- **Why `GET /me`:** the web app keeps the user in `localStorage` and does not ask for it again. Without this request, people who are already logged in would have no currency, and a change on one device would never reach another. The app asks once at start, shows the stored currency meanwhile (AZN if there is none), and updates it from the answer. Nobody has to log in again.
- **Web state:** the currency is part of the stored user in the auth slice, updated by login, sign-up, `GET /me` and `PATCH /me`. `useFormatAmount` and `AmountInput` read it there, so no page passes it along.
- **Where the sign goes**, as in the mockup: in English before the number (`$2,399.88`), except the manat (`2,399.88 ₼`); in Azerbaijani always after it (`2 399,88 $`). Amount fields follow the same rule.
- **The lari sign is not in our font.** Onest has `₼ $ € ₺ £` but not `₾` (checked in the bundled files), and [spec 011](011-design-system.md#the-approved-design) wants every sign checked. The browser then takes `₾` from a system font, so it can look slightly different. Proposal: keep GEL and accept this; a different font for one sign is not worth it, and the code "GEL" stands beside it in the menu.
- **Why not per installment:** the dashboard adds all installments up, and a sum of manats and dollars means nothing without exchange rates.
- **Texts**, English from the mockup, Azerbaijani proposed by Claude and **waiting for Murad's check**:

| Where | English | Azerbaijani |
|---|---|---|
| Menu label | Currency | Valyuta |
| AZN | Azerbaijani manat | Azərbaycan manatı |
| USD | US dollar | ABŞ dolları |
| EUR | Euro | Avro |
| TRY | Turkish lira | Türk lirəsi |
| GBP | British pound | Britaniya funtu |
| GEL | Georgian lari | Gürcü larisi |
| Dialog title | Change currency to US dollar? | Valyuta dəyişdirilsin: ABŞ dolları? |
| Dialog text | Only the sign changes, amounts are not converted: 2,399.88 ₼ will show as $2,399.88. | Yalnız işarə dəyişir, məbləğlər çevrilmir: 2 399,88 ₼ əvəzinə 2 399,88 $ görünəcək. |
| Dialog buttons | Cancel / Change | Ləğv et / Dəyiş |
| Success | Currency changed to US dollar. | Valyuta dəyişdirildi: ABŞ dolları. |
| Error | The currency could not be changed. | Valyutanı dəyişmək mümkün olmadı. |

- **Tests first** for the API, as in specs 005–010.
- **Rollout:** the API first (T1), then the web app (T2). The old web app ignores the new field, so nothing breaks in between.
- **Rollback:** promote the previous Vercel deployment and revert T2; amounts show the manat again and the saved choice stays unused. T1 can stay or be reverted on its own.

## Tasks
- [ ] T1 Library and API: `CURRENCIES`, `currencySchema` and `CURRENCY_INVALID` (with en and az texts); `currency` on the user; `GET` and `PATCH /api/auth/me`; login and sign-up answer the currency; Swagger. Tests first.
- [ ] T2 Web: load the user at start; currency in `useFormatAmount` and `AmountInput`; the **Currency** control, the dialog and the notifications in the account menu. Read the current mockup first. Manual check at 360, 768 and 1280 px, in both languages and themes.
- [ ] T3 Update the feature files in `product/` (US-PREF-03, installment rules, account menu), [`architecture.md`](../architecture.md) (API table, entities, amounts) and `roadmap.md`; add a currency step to the smoke test and run it; set status to `done`.
