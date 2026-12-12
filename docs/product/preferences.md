# Preferences (`US-PREF`)

Language, theme and currency are set in the account menu (see [Screens](auth.md#screens)). Language and theme work without logging in and are remembered **in this browser only**. The currency belongs to the **account**, so it needs a login and is the same on every device.

## US-PREF-01 Choose the language
As a user, I can switch the app between **Azerbaijani (AZ)** and **English (EN)**.
- On the first visit, the app uses the browser's language if it is AZ or EN. Otherwise it uses Azerbaijani.
- The **Language** control shows both languages by their own names, with the current one marked.
- Month and day names in dates follow the chosen language, and so do amounts: `2,419.93 ₼` in English, `2 419,93 ₼` in Azerbaijani, with 2 decimals (see [US-PREF-03](#us-pref-03-choose-my-currency) for other currencies). In the amount fields the separators follow the language too, and the cents are not padded to 2 decimals. *(Since [spec 011](../specs/011-design-system.md).)*
- The page also tells the browser its language, for screen readers and translation.

## US-PREF-02 Choose light or dark theme
As a user, I can choose **Auto**, **Light** or **Dark** with the **Theme** control in the account menu.
- The default is **Auto**: the app follows the device's setting, also when it changes while the app is open. *(Since [spec 011](../specs/011-design-system.md); before, the default was light.)*
- The browser's address bar color on mobile follows the theme.

## US-PREF-03 Choose my currency
As a user, I can choose the currency of my account with the **Currency** control in the account menu. *(Added in [spec 012](../specs/012-currency.md).)*
- It lists the 155 national currencies of ISO 4217 by code and sign ("AZN ₼"), or only the code when there is no sign to show ("CHF"). AZN, USD, EUR, TRY, GBP and GEL come first. New accounts have AZN.
- **Only the sign changes; amounts are not converted.** A dialog says so before the change, with one of my own totals as the example. There is no dialog when I have no installments, or when the amounts look the same after the change (USD and CAD are both `$`).
- Every amount then shows the new sign at once. Another device shows it after a reload.
- In English the sign comes before the number (`$2,419.93`, `CHF 2,419.93`), except the manat; in Azerbaijani it comes after (`2 419,93 $`).
- In a currency without cents, such as JPY, whole amounts show without decimals (`¥1,200`) and the schedule is split into whole amounts. Currencies with 3 decimals, such as KWD, are kept with 2.

## Known bugs
None known right now. The untranslated theme label, the page language that was always Azerbaijani and the inconsistent amounts were fixed in [spec 011](../specs/011-design-system.md).
