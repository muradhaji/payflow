# 010 — Refresh tokens

**Status:** done (2026-12-08) · **Goal:** G2 · **Affects:** api (auth routes, middleware, new refresh token model, tests), libs (codes), web (API client, user menu) · **Stories:** changes [US-AUTH-02](../product/auth.md#us-auth-02-log-in), [US-AUTH-03](../product/auth.md#us-auth-03-stay-logged-in), [US-AUTH-04](../product/auth.md#us-auth-04-log-out)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **A login can't be ended from the server.** The login is one JWT, valid for 30 days, in the `payflow_session` cookie ([spec 009](009-cookie-auth.md)). The server keeps no record of it. Logout only removes the cookie from the browser, so a copied token keeps working for up to 30 days, and there is no way to end it early.
- **There is no "log out everywhere".** Someone who logged in on a shared or lost device can't end that login from another one.
- Murad asked for refresh tokens after spec 009 (2026-12-08).

## What
- **Two tokens, both in `httpOnly` cookies:**
  - **Access token**: the JWT in `payflow_session`, now valid for **15 minutes**. Every request to `/api` carries it, as today.
  - **Refresh token**: a random value in a new cookie, `payflow_refresh`, sent only to `/api/auth`. It lasts **30 days** and is renewed on each use, so you stay logged in while you use the app at least once a month (Murad, 2026-12-08). The server stores only a hash of it.
- **Remember me** (Murad, 2026-12-08): the login form gets a **Remember me** checkbox, unchecked by default.
  - Checked: the refresh cookie lasts 30 days and is renewed on each use, as above.
  - Unchecked: the refresh cookie has no expiry date, so the browser drops it when it closes, and the server ends that login **24 hours** after it started, however often it is refreshed. The server limit matters because many browsers restore such cookies when they reopen.
  - Sign-up always remembers (it has no checkbox), as today.
- **Refreshing:** `POST /api/auth/refresh` takes the refresh cookie and answers with a new access token and a new refresh token (rotation). The old refresh token can't be used again.
- **Reuse ends the login** (Murad, 2026-12-08): if a refresh token that was already used comes back, someone has a copy. The API revokes that device's whole chain of refresh tokens; the real user logs in again, and the copy stops working.
- **Logout ends the login on the server:** `POST /api/auth/logout` revokes that device's chain and clears both cookies. The access token in a copied cookie still works until its 15 minutes end.
- **Log out on all devices** (Murad, 2026-12-08): `POST /api/auth/logout-all` revokes every refresh token of the user. The user menu gets **Log out on all devices** under **Log out**.
- **Deleting the account** removes all its refresh tokens.
- **The web app refreshes by itself:** when a request answers `401` for the session, the client calls `/api/auth/refresh` once and retries the request. Only if refreshing fails does the app log out with the session message ([spec 008](008-api-client.md)). Requests that fail at the same moment share one refresh.
- **People logged in today log in once more** (Murad, 2026-12-08): their 30-day tokens are refused once the switch ships.

**Not included:** remember me on sign-up (it always remembers); a list of devices or sessions in the UI; ending one chosen device from another; remembering the device or location of a login; shortening the 15-minute window in which a copied access token still works (that would need a server lookup on every request); a Content-Security-Policy; the mobile app's login.

## Done when
1. ✅ API tests: login with `remember: true` and sign-up set both cookies (`payflow_refresh` with `HttpOnly`, `SameSite=Lax`, `Path=/api/auth`, 30 days); login with `remember: false` (or without it) sets `payflow_refresh` with no expiry date, refreshing keeps it that way, and the family is refused 24 hours after the login; the access token expires after 15 minutes; `POST /api/auth/refresh` with a valid refresh cookie sets two new cookies, and the old refresh token is refused afterwards; a reused refresh token revokes its chain (the newest token of the chain is refused too); logout revokes the chain; logout-all revokes every chain of the user and no other user's; deleting the account removes its refresh tokens; a token from before this spec answers `401`. (API tests: `auth.refresh.test.ts`, `auth.token.test.ts`, `auth.cookie.test.ts`.)
2. ✅ Two requests that refresh at the same moment (two tabs) both succeed, and the login is not ended as a reuse (test). (Test: a second use within 10 seconds answers `204` and keeps the login. Two requests arriving at the very same moment are handled by an atomic claim in the code; that race itself is not reproduced in a test.)
3. ✅ In the web app, with the access token expired, the next action works without a visible logout: the client refreshes and retries (manual check, with a short access lifetime set locally). (Checked locally in T2 with a 20-second access token.)
4. ✅ **Log out on all devices** in one browser ends the login in another browser: its next request after the access token expires opens **Log in** with the session message (manual check). (Checked locally in T3, the second login made with curl; on production after T4, logout-all answered `204`.)
5. ✅ In the web app, **Remember me** is unchecked by default; logging in without it, closing every window of the browser and opening the app again opens **Log in** (manual check; browsers that restore sessions keep the login, at most 24 hours). (Checked by Murad on production, 2026-12-08.)
6. ✅ Refresh tokens past their 30 days are removed from the database by themselves (TTL index). (Test: the index exists with `expireAfterSeconds: 0`.)
7. ✅ After deploy, the [smoke test](../smoke-test.md) passes on production. (2026-12-08; step 1 by Claude, steps 2–10 and the remember me check by Murad.)

## How
- **Decision 1 — lifetimes** (Murad, 2026-12-08): access 15 minutes, refresh 30 days, sliding. Short access tokens limit what a copy can do; the sliding refresh keeps regular users logged in, as the 30-day token does today.
- **Remember me:** the login body gets an optional `remember` boolean (`loginSchema` in `@payflow/schemas`; missing means `false`). The family stores `remember` and `loginExpiresAt` (24 hours after the login when not remembered); each rotation copies both, so the choice and the hard end survive refreshes. A cookie without `Max-Age` is a session cookie. Default unchecked (proposed by Claude, accepted with the spec): it is the safer choice for a money app used on shared computers; the cost is that logins stop lasting a month unless the box is ticked. Texts: en "Remember me", az "Məni xatırla" (confirmed by Murad, 2026-12-08).
- **Decision 2 — rotation with reuse detection** (Murad, 2026-12-08): the standard pattern for refresh tokens kept in a browser. Each refresh token belongs to a **family** (one login on one device). Refreshing marks the token as used and adds its successor to the family. If a used token comes back, the whole family is deleted.
- **Two tabs at once:** both tabs share the cookies, so they can send the same refresh token within a moment of each other. Without care, the second request would look like a reuse and end the login. So a token used **less than 10 seconds ago** is not treated as reuse: the API answers `204` without issuing new tokens, because the first request already set the new cookies in the shared browser, and the client retries with them. A copy used inside those 10 seconds gets no tokens either. Within one tab, the client sends only one refresh at a time.
- **Storage:** a new collection, `refreshtokens`: `user`, `family`, `tokenHash` (SHA-256 of the random value, so a database leak can't be used to log in), `usedAt`, `expiresAt` with a TTL index. One lookup per refresh, not per request: normal requests check only the access token, as today.
- **Access token type:** new access tokens carry `typ: 'access'`, and `protect` refuses tokens without it. This is how today's 30-day tokens stop working (Decision 3 below), and it keeps a refresh token from ever being used as an access token.
- **Decision 3 — one re-login** (Murad, 2026-12-08), as in [spec 009](009-cookie-auth.md): old tokens answer `401 TOKEN_INVALID`; the client tries to refresh, has no refresh cookie, and shows the session message.
- **Decision 4 — log out on all devices** (Murad, 2026-12-08): the endpoint needs a valid access token (the client refreshes first if needed). New texts: en "Log out on all devices", az "Bütün cihazlarda çıxış et" (confirmed by Murad, 2026-12-08).
- **New codes** (with az and en texts in the library): `REFRESH_TOKEN_INVALID` (missing, unknown, expired or reused refresh token). The client treats it like the session codes from [spec 008](008-api-client.md).
- **Rate limit:** `POST /api/auth/refresh` gets a per-address limit like sign-up (generous, e.g. 60 in 15 minutes), so it can't be used to probe refresh values.
- **Rollout without downtime:** (1) the API sets the refresh cookie on login and sign-up and adds refresh, logout and logout-all, while access tokens still last 30 days and old tokens still work; (2) the web app refreshes and retries, and gets the menu item; (3) the API shortens access tokens to 15 minutes and refuses tokens without `typ`. Doing (3) before (2) would log everyone out every 15 minutes.
- **Tests first:** each API change starts with failing tests, as in specs 005–009. Token lifetimes are read through one module, so tests can move time forward with Vitest's fake timers instead of waiting.
- **Rollback:** each step is its own pull request. Step 3 is rolled back first if the web app's refresh misbehaves; steps 1 and 2 can be rolled back alone.

## Tasks
- [x] T1 API: refresh token model with TTL index; login and sign-up set `payflow_refresh`, with `remember` on login (session cookie and a 24-hour end when not remembered); `POST /api/auth/refresh` with rotation, reuse detection and the 10-second window; logout revokes the family; `POST /api/auth/logout-all`; account delete removes refresh tokens; rate limit on refresh; `REFRESH_TOKEN_INVALID` with az and en texts; Swagger. Access tokens unchanged (30 days, old ones accepted). Tests first. (Also `REMEMBER_INVALID` for a `remember` that is not true or false, checked before the user lookup; en "\"Remember me\" must be on or off.", az "\"Məni xatırla\" yalnız açıq və ya bağlı ola bilər.", written by Claude in auto mode, never seen by app users. `REFRESH_TOKEN_INVALID` reuses the session texts. Lifetimes live in `apps/api/src/config/tokens.ts`; the tests move the clock with fake Dates. The refresh limit is 60 per address in 15 minutes.)
- [x] T2 Web: refresh and retry once on a session `401`, one refresh at a time; logout and the session message as before when refreshing fails. Manual check with a short access lifetime set locally. (Checked locally with a 20-second access token, not committed: after it expired, a reload answered `401`, the client refreshed (`204`) and retried (`200`) with no logout; after the login was ended, the refresh answered `401` and the app opened **Log in** with the session message.)
- [x] T3 Web: **Remember me** checkbox on the login form (unchecked by default) and **Log out on all devices** in the user menu, with en and az texts. Manual check. (Menu label in the menu's capitals: "LOG OUT ON ALL DEVICES" / "BÜTÜN CİHAZLARDA ÇIXIŞ ET". Checked locally: the box starts unchecked and such a login is stored with its 24-hour end; logging out on all devices in the browser also ended a second login made with curl, whose refresh then answered `REFRESH_TOKEN_INVALID`.)
- [x] T4 API: access tokens last 15 minutes and carry `typ: 'access'`; tokens without it answer `401 TOKEN_INVALID`. After T2 is live. Tests first. (T2's refresh was confirmed in the live web bundle before this change.)
- [x] T5 Update the feature files in `product/` (US-AUTH-03, US-AUTH-04), [`architecture.md`](../architecture.md) (login, API table) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The rollout kept everyone logged in until the planned moment: the API issued refresh tokens next to the 30-day tokens (T1), the web app learned to refresh (T2, T3), and only after T2 was confirmed in the live bundle did access tokens become 15 minutes (T4).
- Fake Dates let the tests cover 24 hours, 30 days and 15 minutes without waiting; the suite grew from 220 to 247 tests.
- Each production step was checked through the real site with throwaway accounts, deleted afterwards.

**Changed on purpose**
- Remember me was added during the spec review (Murad): unchecked by default; unchecked logins get a session cookie and a 24-hour end.
- `REMEMBER_INVALID` was added for a `remember` that is not true or false, checked before the user lookup; its texts were written by Claude in auto mode and app users never see them.
- Logout answers `204` and works without a login, as in spec 009, so stale cookies can always be cleared.

**Surprises**
- The refresh tests had to share one user: the sign-up limit (10 per test file) would otherwise have been reached.
- The local check of T2 needed a 20-second access token; it was set in the working copy only and reverted before committing.

**Next time**
- Keep test files under the per-file rate limits from the start when a feature needs many logins.
- Next on the roadmap: 011 (design system and layout).
