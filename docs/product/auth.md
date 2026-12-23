# Auth (`US-AUTH`)

Accounts use a **username and password** only. There is no email, no password reset and no password change.

## US-AUTH-01 Sign up
As a visitor, I can create an account, so that my payments are saved.
- The form has username, password and confirm password.
- On success I am logged in and taken to the **Dashboard**.
- If the username is taken, I see "Username already exists."

## US-AUTH-02 Log in
As a user, I can log in with my username and password.
- On success I am taken to the **Dashboard**.
- If I am already logged in and open `/login` or `/signup`, I am sent to the **Dashboard**. *(Also `/signup` since [spec 017](../specs/017-home-and-login.md).)*
- Password managers can fill in and save the username and password.
- The form uses the same field rules as sign-up, so even a wrong password must meet the password rules.
- An unknown username and a wrong password show the same message, "Incorrect username or password.", so the page does not reveal which usernames exist. *(Changed in [002/T5](../specs/002-backend-hardening.md#tasks).)*
- A **Remember me** box, unchecked by default, decides how long I stay logged in ([US-AUTH-03](#us-auth-03-stay-logged-in)). *(Added in [spec 010](../specs/010-refresh-tokens.md).)*

## US-AUTH-03 Stay logged in
As a user, I stay logged in while I keep using the app. *(Changed in [spec 010](../specs/010-refresh-tokens.md).)*
- With **Remember me** (and after sign-up), I stay logged in as long as I use the app at least once every **30 days**, even after closing the browser.
- Without it, my login ends when I close the browser, and after **24 hours** at the latest.
- My login renews itself in the background every 15 minutes; I don't notice it.
- When my login stops working (it ended as above, I logged out on all devices elsewhere, or my account was deleted elsewhere), the next request logs me out and opens **Log in** with "Your session has expired. Please log in again." *(Added in [008/T5](../specs/008-api-client.md#tasks).)*
- A wrong password (on **Log in** or **Delete account**) does not end the session.
- My login is kept in a cookie that page scripts cannot read, so a malicious script can't copy it. *(Changed in [spec 009](../specs/009-cookie-auth.md); people logged in before it logged in once more.)*

## US-AUTH-04 Log out
As a user, I can log out from the account menu.
- If I am on a private page, I am sent to **Log in**. Otherwise I stay where I am.
- Logging out clears the loaded installments, so the next user on the same tab never sees them. *(Fixed in [008/T2](../specs/008-api-client.md#tasks).)*
- Logging out ends my login on the server too, so a copy of it stops working within 15 minutes. *(Changed in [spec 010](../specs/010-refresh-tokens.md).)*
- **Log out on all devices** in the account menu ends every login of my account, on every device. *(Added in [spec 010](../specs/010-refresh-tokens.md).)*

## US-AUTH-05 Delete my account
As a user, I can delete my account with all my installments and labels.
- I open **Delete account** from the account menu, and a dialog asks for my password.
- On success I see a confirmation and I am logged out. **This cannot be undone.**
- With a wrong password I see "Incorrect password." and nothing is deleted.

## US-AUTH-06 Private pages
As a visitor, I cannot see payment pages without logging in.
- Every page under `/payments`, and `/labels`, sends a logged-out visitor to **Log in**.

## US-AUTH-07 Protection against password guessing
As a user, my account is protected from someone trying many passwords. *(Added in [002/T6](../specs/002-backend-hardening.md#tasks).)*
- After **10 failed logins** from one internet address within **15 minutes**, further login attempts from that address are refused for the rest of the 15 minutes, and the page shows "Too many attempts. Please try again in a few minutes."
- Successful logins do not count, so normal use is never blocked.
- Sign-up has the same limit, counting every attempt, to slow down mass account creation.
- Failed logins are also limited per account: after **10 failed logins for one username** within **15 minutes**, from any address, that account's login waits for the rest of the 15 minutes. *(Added in [009/T3](../specs/009-cookie-auth.md#tasks), so a faked address does not help a password guesser.)*
- Other people are not affected by the per-address limit. Someone who knows my username can block my login for up to 15 minutes by failing on purpose; this was accepted in spec 009.

## Rules
| Field | Rule |
|---|---|
| Username | 6–20 characters, only lowercase letters `a–z` and digits `0–9`, unique |
| Password | 8–20 characters, at least one letter and one digit, no spaces |
| Confirm password | Must match the password (sign-up only) |

- Field errors appear under each field. Errors from the server appear in a box above the submit button, and screen readers announce them.
- A server error belongs to its form: switching between **Log in** and **Sign up** clears it. *(Fixed in [008/T2](../specs/008-api-client.md#tasks): each form has its own request state.)*

## Screens
- **Log in** (`/login`) and **Sign up** (`/signup`): a panel with the form and a link to the other form; on large screens a teal panel stands beside it. *(Since [spec 017](../specs/017-home-and-login.md).)*
- **Account menu** (the account button: top right on larger screens, last in the bottom bar on phones): shows the username, or "Menu" when logged out. It holds the language, currency (only when logged in) and theme controls, then **Log out**, **Log out on all devices** and **Delete account**, or **Log in** and **Sign up** when logged out. *(Since [spec 011](../specs/011-design-system.md).)*
- **Navigation** for logged-in users: **Dashboard**, **Payments** (opens this month's payments) and **Add installment**, in the header on larger screens and in a floating bar at the bottom on phones. Every page, also **Not found**, has the header and the footer.
- **Delete account dialog**: a warning that the account and every installment in it are removed for good, a password field, and **Cancel** and **Delete** buttons.
