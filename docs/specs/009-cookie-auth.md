# 009 — Login in an httpOnly cookie

**Status:** in progress · **Goal:** G2 · **Affects:** api (auth routes, middleware, headers, tests), web (API client, auth state, logout), infra (Vercel rewrite, Vite proxy) · **Stories:** changes [US-AUTH-03](../product/auth.md#us-auth-03-stay-logged-in), [US-AUTH-04](../product/auth.md#us-auth-04-log-out)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **The login token can be read by any script on the page.** The web app keeps it in `localStorage` (`persist:auth`, [spec 008](008-api-client.md)) and sends it as `Authorization: Bearer`. If script ever runs on the page through a cross-site scripting (XSS) bug or a compromised npm package, it can copy the token and use it from anywhere for up to 30 days. Murad raised this after 008.
- **An `httpOnly` cookie can't be read by scripts.** The browser stores it and sends it with each request to the API, and page code never sees it. A script on the page could still send requests while the page is open, but it could not take the token away.
- **The two apps are on different sites** (`payflow-live.vercel.app` and `payflow-api-gpwu.onrender.com`), and there is no custom domain. A cookie set by the API would be a third-party cookie, which Safari and Firefox block (and Chrome partly). So the browser has to reach the API through the web app's own address.

## What
- **The API is reached through the web app's address:** a Vercel rewrite forwards `https://payflow-live.vercel.app/api/*` to Render. For the browser, the web app and the API are one site. Locally, the Vite dev server does the same for `http://localhost:5173/api/*`.
- **Login and sign-up set the cookie:** `payflow_session`, with `HttpOnly`, `SameSite=Lax`, `Path=/api`, a 30-day lifetime (as the token today), and `Secure` everywhere except local development (`COOKIE_SECURE=false`). The response body keeps `_id` and `username`, but no longer contains the token.
- **The API reads the token only from the cookie.** The `Authorization: Bearer` header is no longer accepted (Murad's choice, 2026-12-07); the mobile app will get its own way to log in, designed in its own spec.
- **Log out goes through the API:** a new `POST /api/auth/logout` clears the cookie, because page scripts can't. Deleting the account clears it too.
- **No caching of API answers:** every `/api` response carries `Cache-Control: private, no-store`. Vercel caches proxied responses by default for new projects, which would show one user's installments to another.
- **Requests from other sites are refused:** a request that changes data (`POST`, `PUT`, `PATCH`, `DELETE`) and carries an `Origin` header that is not the web app's answers `403 ORIGIN_NOT_ALLOWED`. This backs up `SameSite=Lax` against cross-site request forgery (CSRF).
- **The web app keeps no token:** the auth state holds only the user (`_id`, `username`) for the header and the private routes. Session expiry ([spec 008](008-api-client.md)) works as before: a `401` for the session logs out and shows the message.
- **People logged in today log in once more** (Murad's choice, 2026-12-07): the old stored token is dropped, and their next visit opens **Log in**.

**Not included:** a custom domain; a `GET /api/auth/me` endpoint (the stored user is enough for the screens, and the first request answers `401` if the cookie is gone); refreshing or rotating tokens; logging out other devices; a Content-Security-Policy for the web app (a good next step against XSS, but its own change); the mobile app's login; removing the CORS setup (still used by Swagger and local tools); moving the API to Vercel.

## Done when
1. After login on production, DevTools shows the `payflow_session` cookie with `HttpOnly`, `Secure` and `SameSite=Lax`, and `localStorage` holds no token (`persist:auth` has only the user).
2. API tests: login and sign-up set the cookie and return no token in the body; a protected route answers `401 TOKEN_NOT_PROVIDED` with no cookie, `401 TOKEN_INVALID` with a bad one, and ignores an `Authorization: Bearer` header; `POST /api/auth/logout` and a successful account delete clear the cookie; a changing request with a foreign `Origin` answers `403 ORIGIN_NOT_ALLOWED`; every `/api` response has `Cache-Control: private, no-store`.
3. Through the Vercel rewrite (preview and production): the `Set-Cookie` header reaches the browser; two different users never see each other's data, and the response shows no Vercel cache hit (`x-vercel-cache` is not `HIT`).
4. The login rate limit ([spec 002](002-backend-hardening.md)) still counts each visitor separately behind the rewrite: logging in wrongly from one browser does not lock out another.
5. Logging out clears the cookie: the next request with the old cookie value answers `401`, and the browser no longer sends one.
6. A user logged in before the switch is sent to **Log in** on their next visit, and can log in normally.
7. After deploy, the [smoke test](../smoke-test.md) passes on production.

## How
- **Decision 1 — Vercel rewrite, no custom domain.** Murad has no custom domain. A rewrite in `apps/web/vercel.json` (`/api/:path*` to the Render URL), placed before the SPA rewrite, makes the API first-party. It is part of the free Hobby plan; Vercel waits up to 120 seconds for the API, which covers Render's wake-up of up to 60 seconds. Side effects: no CORS preflight requests from the web app, and API calls show in Vercel's request logs.
- **Decision 2 — cookie only, no Bearer** (Murad, 2026-12-07). Keeping Bearer would mean returning the token in the login body, where page scripts can read it, so the protection would be half done. The mobile app's spec will add a way for it to log in.
- **Decision 3 — one re-login for current users** (Murad, 2026-12-07). Swapping old tokens for cookies would need an extra endpoint that accepts the old token, to be removed later. There are few users today.
- **Cookie attributes:** `HttpOnly` keeps it from page scripts. `SameSite=Lax` stops the browser from sending it with requests started by other sites, except plain link navigations, which never reach `/api`. `Path=/api` keeps it off page loads. `Secure` is on unless `COOKIE_SECURE=false`, which only `apps/api/.env.example` sets for local development: Safari does not keep a secure cookie on `http://localhost`. The API has no `NODE_ENV` setting today, so an explicit flag is clearer. The cookie is signed by the JWT itself; no extra cookie signing is needed.
- **Origin check:** for changing methods, the API compares `Origin` (when present) with the same allowed list as CORS (`CORS_ORIGINS`, `CORS_ORIGIN_PATTERN` for previews). Browsers always send `Origin` on such requests; tools like curl and the tests send none and are not affected. With `SameSite=Lax` and JSON-only bodies this covers CSRF without CSRF tokens.
- **Rate limit behind two proxies:** the visitor's IP now passes Vercel, then Render. `app.set('trust proxy', 1)` would take Vercel's address as the visitor, so every user would share one login limit. The trusted hop count is checked on a preview (log `req.ip` once), then set to the value that gives the visitor's IP; the rate-limit tests pin it.
- **Caching:** the API sets `Cache-Control: private, no-store` on all `/api` responses (one small middleware). Checked on a preview with two users before the web app depends on the rewrite.
- **Web app:** the API client's base URL becomes the same origin (`/api/...` paths, `VITE_API_BASE_URL` removed). `prepareHeaders` no longer sets `Authorization`; the browser sends the cookie by itself. The auth state drops `token`; the private routes and the header use `user`. `signOut` calls `POST /api/auth/logout` first, then clears the state and the cache as today. The persisted state gets a version bump, so an old `persist:auth` with a token is discarded (Decision 3).
- **Swagger:** the docs switch from `bearerAuth` to a cookie scheme, so "Try it out" works after a login in the same browser.
- **Rollout without downtime:** the API and the web app deploy separately. So: (1) the API sets the cookie and accepts it, next to Bearer, and sends `no-store`; (2) the rewrite goes live and is checked; (3) the web app switches to the cookie; (4) the API stops returning the token and stops accepting Bearer. Until step 4, the old web app keeps working.
- **Tests first:** the auth tests change from `Authorization` headers to cookies (supertest agents keep cookies between requests), and each behavior change starts with a failing test, as in specs 005–007.
- **Rollback:** each step is its own pull request. Steps 1–3 can be rolled back alone (redeploy the previous Render deploy or promote the previous Vercel deployment, and revert the merge). After step 4, rolling back the web app alone would break login, so step 4 is rolled back first.

## Tasks
- [x] T1 API: `Cache-Control: private, no-store` on all `/api` responses; login and sign-up set `payflow_session` (token still in the body); `protect` reads the cookie, then Bearer; `POST /api/auth/logout`; account delete clears the cookie. Tests first; Swagger updated. (Logout answers `204` with no body, so it needs no new message code; it works without a login, so a stale cookie can always be cleared. Adds `cookie-parser`.)
- [x] T2 API: refuse changing requests with a foreign `Origin` (`403 ORIGIN_NOT_ALLOWED`, with az and en texts in the library). Tests first. (en "This request came from a site that is not allowed.", az "Bu sorğu icazə verilməyən saytdan göndərilib.", written by Claude in auto mode; users of the app never see it.)
- [ ] T3 Infra: Vercel rewrite `/api/*` to Render, and the Vite dev proxy. On a preview: `Set-Cookie` reaches the browser, no cache hits with two users, the visitor's IP reaches the rate limit (`trust proxy` set to the right hop count, with a test).
- [ ] T4 Web: same-origin API client with no token; auth state keeps only the user; logout calls the API; old persisted tokens discarded. Manual check.
- [ ] T5 API: stop returning the token in the body and stop accepting Bearer, after the web app from T4 is live. Tests first.
- [ ] T6 Update the feature files in `product/` (US-AUTH-03, US-AUTH-04), [`architecture.md`](../architecture.md) (API, token, hosting, web data fetching) and `roadmap.md`; run the smoke test; set status to `done`.
