# 017 — Home, login, sign-up and not found

**Status:** done · **Goal:** G3 · **Affects:** web · **Stories:** changes the screens of [accounts](../product/auth.md#screens) and the [other pages](../product/dashboard.md#other-pages)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- These are the last pages in the old layout, and the first ones a new user sees.
- The home page describes PayFlow in general words and does not say what it does.
- A logged-in user who opens the home page is asked to sign up again.

## What
- **Home:** the blue panel with the headline, one sentence about what PayFlow does, **Get started**, **View other projects**, and a row of bars. For a logged-in user **Get started** opens the dashboard.
- **Log in and Sign up:** from 992 px a blue panel beside the form; below that only the form. The page's name is its heading. Sign-up's button says **Create account**.
- **Messages in the forms** (a wrong password, a taken username, an ended session) stand in a colored box above the button, and screen readers announce them.
- **Sign up** sends a logged-in user to the dashboard, as **Log in** already does.
- **Password managers** are told what each field is, so they fill in and save the right one.
- **Not found:** a large "404", one sentence and a button home. The drawing goes.
- **The delete account dialog** looks like the one for an installment, and its button says **Delete** instead of "Confirm".

**Not included:** changes to how login works ([spec 009](009-cookie-auth.md), [spec 010](010-refresh-tokens.md)); resetting a password; API changes.

## Done when
1. Signing up, logging in with and without **Remember me**, logging out and deleting the account work as before and send the same requests.
2. A wrong password, a taken username and an ended session show their message in the form, in both languages.
3. Logged in, `/login` and `/signup` open the dashboard, and **Get started** on the home page does too.
4. Every page works at 360, 768 and 1280 px, in both themes and languages, without sideways scrolling (manual check).
5. `grep -rn "Illustration" apps/web/src` finds nothing.
6. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p) screens "Home", "Log in", "Sign up", "Not found" and "Delete account"; read the current version before building.
- **One layout for both forms**, `AuthPage`, with the blue panel from [spec 015](015-installment-details.md). One box for messages, `FormMessage`, also for the wrong sum in the [installment form](016-installment-form.md).
- **Decision 1 — the panel beside the form starts at 992 px**, not 768: in half of a tablet's width neither its headline nor the form has enough room.
- **Texts.** English from the mockup, Azerbaijani proposed by Claude; these are all the new ones, for Murad's check. Field labels, placeholders, field errors and API messages stay as they are.

| Where | English | Azerbaijani |
|---|---|---|
| Home | Track your payments, stay on top of your budget | Ödənişlərinizi izləyin, büdcənizi nəzarətdə saxlayın |
| Home | Enter what you bought and over how many months. PayFlow splits it up and shows what to pay next. | Nə aldığınızı və neçə aya ödəyəcəyinizi yazın. PayFlow məbləği aylara bölür və növbəti ödənişi göstərir. |
| Log in, Sign up | Every installment, month by month | Hər taksit, aybaay |
| Log in | Log in | Daxil olun |
| Sign up | Sign up | Qeydiyyat |
| Sign up | Create account | Hesab yarat |
| Not found | This page does not exist or has moved. | Bu səhifə mövcud deyil və ya köçürülüb. |
| Not found | Back to home | Ana səhifəyə qayıt |
| Delete account | Delete account? | Hesab silinsin? |
| Delete account | This removes your account and every installment in it. It cannot be undone. | Hesabınız və bütün taksitləriniz silinəcək. Bunu geri qaytarmaq mümkün deyil. |
| Delete account | Cancel / Delete | Ləğv et / Sil |

- **Rollback:** web only. Promote the previous Vercel deployment and revert the merge.

## Tasks
- [x] T1 Web: the four pages and the dialog. Read the current mockup first.
- [x] T2 Update the feature files in `product/` (accounts, dashboard), [`architecture.md`](../architecture.md), the smoke test and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- With this spec every page of the [approved design](011-design-system.md#the-approved-design) is built: specs 011 to 017, each live on its own.
- The shared pieces paid off: the blue panel is now on six pages, and the box for form messages came from the installment form.
- A known bug went away on the side: a logged-in user could open the sign-up page.

**Changed on purpose**
- The blue panel beside the forms starts at 992 px, because half a tablet is too narrow for it.

**Surprises**
- None. A checkbox that looked wrong in a screenshot was checked by its computed colors, as the retro of [spec 012](012-currency.md) asked, and was right.

**Next time**
- The design is complete, so the next specs come from the roadmap's **Later** list, not from the mockup.
