# Preferences (`US-PREF`)

Language and theme are set in the account menu (see [Screens](auth.md#screens)). They work without logging in and are remembered **in this browser only**, not in the account.

## US-PREF-01 Choose the language
As a user, I can switch the app between **Azerbaijani (AZ)** and **English (EN)**.
- On the first visit, the app uses the browser's language if it is AZ or EN. Otherwise it uses Azerbaijani.
- The **Language** control shows both languages by their own names, with the current one marked.
- Month and day names in dates follow the chosen language, and so do amounts: `2,419.93 ₼` in English, `2 419,93 ₼` in Azerbaijani, always with 2 decimals. In the amount fields the separators follow the language too, and the cents are not padded to 2 decimals. *(Since [spec 011](../specs/011-design-system.md).)*
- The page also tells the browser its language, for screen readers and translation.

## US-PREF-02 Choose light or dark theme
As a user, I can choose **Auto**, **Light** or **Dark** with the **Theme** control in the account menu.
- The default is **Auto**: the app follows the device's setting, also when it changes while the app is open. *(Since [spec 011](../specs/011-design-system.md); before, the default was light.)*
- The browser's address bar color on mobile follows the theme.

## Known bugs
None known right now. The untranslated theme label, the page language that was always Azerbaijani and the inconsistent amounts were fixed in [spec 011](../specs/011-design-system.md).
