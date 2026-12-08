# 009 — Login in an httpOnly cookie

**Status:** done (2026-12-08) · **Goal:** G2 · **Affects:** api (auth routes, middleware, headers, tests), web (API client, auth state, logout), infra (Vercel rewrite, Vite proxy) · **Stories:** changes [US-AUTH-03](../product/auth.md#us-auth-03-stay-logged-in), [US-AUTH-04](../product/auth.md#us-auth-04-log-out)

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
1. ✅ After login on production, DevTools shows the `payflow_session` cookie with `HttpOnly`, `Secure` and `SameSite=Lax`, and `localStorage` holds no token (`persist:auth` has only the user). (Checked by Murad on production, 2026-12-08.)
2. ✅ API tests: login and sign-up set the cookie and return no token in the body; a protected route answers `401 TOKEN_NOT_PROVIDED` with no cookie, `401 TOKEN_INVALID` with a bad one, and ignores an `Authorization: Bearer` header; `POST /api/auth/logout` and a successful account delete clear the cookie; a changing request with a foreign `Origin` answers `403 ORIGIN_NOT_ALLOWED`; every `/api` response has `Cache-Control: private, no-store`. (API tests: `auth.cookie.test.ts`, `auth.token.test.ts`, `safety.test.ts`.)
3. ✅ Through the Vercel rewrite (preview and production): the `Set-Cookie` header reaches the browser; two different users never see each other's data, and the response shows no Vercel cache hit (`x-vercel-cache` is not `HIT`). (Checked on production in T3 and T5 with throwaway accounts, deleted afterwards.)
4. ✅ The login rate limit ([spec 002](002-backend-hardening.md)) still counts each visitor separately behind the rewrite, and failed logins are also limited per username, from any address (tests with two-proxy `X-Forwarded-For` headers).
5. ✅ Logging out clears the cookie: the browser no longer sends one, so the next request answers `401`. (Checked locally in T4: after logout `/api/installments` answers `401 TOKEN_NOT_PROVIDED`; API test for the cleared cookie.) *(Reworded at close-out: the first draft said the old cookie value would also answer `401`. It doesn't: the token is a stateless JWT, so a copied value stays valid until its 30 days end. Revoking tokens needs a server-side session store or blocklist, which is not part of this spec.)*
6. ✅ A user logged in before the switch is sent to **Log in** on their next visit, and can log in normally. (Checked locally in T4 with an old-format stored login.)
7. ✅ After deploy, the [smoke test](../smoke-test.md) passes on production. (2026-12-08; step 1 by Claude, steps 2–10 and the cookie check by Murad.)

## How
- **Decision 1 — Vercel rewrite, no custom domain.** Murad has no custom domain. A rewrite in `apps/web/vercel.json` (`/api/:path*` to the Render URL), placed before the SPA rewrite, makes the API first-party. It is part of the free Hobby plan; Vercel waits up to 120 seconds for the API, which covers Render's wake-up of up to 60 seconds. Side effects: no CORS preflight requests from the web app, and API calls show in Vercel's request logs.
- **Decision 2 — cookie only, no Bearer** (Murad, 2026-12-07). Keeping Bearer would mean returning the token in the login body, where page scripts can read it, so the protection would be half done. The mobile app's spec will add a way for it to log in.
- **Decision 3 — one re-login for current users** (Murad, 2026-12-07). Swapping old tokens for cookies would need an extra endpoint that accepts the old token, to be removed later. There are few users today.
- **Cookie attributes:** `HttpOnly` keeps it from page scripts. `SameSite=Lax` stops the browser from sending it with requests started by other sites, except plain link navigations, which never reach `/api`. `Path=/api` keeps it off page loads. `Secure` is on unless `COOKIE_SECURE=false`, which only `apps/api/.env.example` sets for local development: Safari does not keep a secure cookie on `http://localhost`. The API has no `NODE_ENV` setting today, so an explicit flag is clearer. The cookie is signed by the JWT itself; no extra cookie signing is needed.
- **Origin check:** for changing methods, the API compares `Origin` (when present) with the same allowed list as CORS (`CORS_ORIGINS`, `CORS_ORIGIN_PATTERN` for previews). Browsers always send `Origin` on such requests; tools like curl and the tests send none and are not affected. With `SameSite=Lax` and JSON-only bodies this covers CSRF without CSRF tokens.
- **Rate limit behind two proxies (decided by Murad, 2026-12-07):** behind the rewrite the visitor's address passes Vercel, then Render. With `trust proxy` 1 the API counted Vercel's rotating servers instead of the visitor (seen on production in T3: one computer's failed logins landed in several counters). The API now trusts both hops (`trust proxy` 2), so `req.ip` is the visitor. A caller who skips Vercel and calls Render directly can fake that address, so failed logins are also counted **per username** (10 in 15 minutes for one account, from any address). Of the options (per username, trusting the extra hop, or accepting only traffic that came through Vercel), Murad chose per username plus trusting the extra hop: the smallest change that still stops guessing a password. Accepted cost: someone who knows a username can block its login for 15 minutes.
- **Caching:** the API sets `Cache-Control: private, no-store` on all `/api` responses (one small middleware). Checked on a preview with two users before the web app depends on the rewrite.
- **Web app:** the API client's base URL becomes the same origin (`/api/...` paths, `VITE_API_BASE_URL` removed). `prepareHeaders` no longer sets `Authorization`; the browser sends the cookie by itself. The auth state drops `token`; the private routes and the header use `user`. `signOut` calls `POST /api/auth/logout` first, then clears the state and the cache as today. The persisted state gets a version bump, so an old `persist:auth` with a token is discarded (Decision 3).
- **Swagger:** the docs switch from `bearerAuth` to a cookie scheme, so "Try it out" works after a login in the same browser.
- **Rollout without downtime:** the API and the web app deploy separately. So: (1) the API sets the cookie and accepts it, next to Bearer, and sends `no-store`; (2) the rewrite goes live and is checked; (3) the web app switches to the cookie; (4) the API stops returning the token and stops accepting Bearer. Until step 4, the old web app keeps working.
- **Tests first:** the auth tests change from `Authorization` headers to cookies (supertest agents keep cookies between requests), and each behavior change starts with a failing test, as in specs 005–007.
- **Rollback:** each step is its own pull request. Steps 1–3 can be rolled back alone (redeploy the previous Render deploy or promote the previous Vercel deployment, and revert the merge). After step 4, rolling back the web app alone would break login, so step 4 is rolled back first.

## Tasks
- [x] T1 API: `Cache-Control: private, no-store` on all `/api` responses; login and sign-up set `payflow_session` (token still in the body); `protect` reads the cookie, then Bearer; `POST /api/auth/logout`; account delete clears the cookie. Tests first; Swagger updated. (Logout answers `204` with no body, so it needs no new message code; it works without a login, so a stale cookie can always be cleared. Adds `cookie-parser`.)
- [x] T2 API: refuse changing requests with a foreign `Origin` (`403 ORIGIN_NOT_ALLOWED`, with az and en texts in the library). Tests first. (en "This request came from a site that is not allowed.", az "Bu sorğu icazə verilməyən saytdan göndərilib.", written by Claude in auto mode; users of the app never see it.)
- [x] T3 Infra: Vercel rewrite `/api/*` to Render, and the Vite dev proxy. On a preview: `Set-Cookie` reaches the browser, no cache hits with two users, the visitor's IP reaches the rate limit (`trust proxy` set to the right hop count, with a test). (Checked on production after merge, because Vercel previews need a Vercel login: the cookie passes the rewrite, two throwaway accounts saw only their own data with `x-vercel-cache: MISS`, and the rate limit counted Vercel's servers instead of the visitor; fixed with `trust proxy` 2 and the per-username login limit, tests first.)
- [x] T4 Web: same-origin API client with no token; auth state keeps only the user; logout calls the API; old persisted tokens discarded. Manual check. (The persisted state is version 1 and keeps only the user; older stored state is discarded. Logout still clears the app if the API can't be reached. `VITE_API_BASE_URL` is no longer read.)
- [x] T5 API: stop returning the token in the body and stop accepting Bearer, after the web app from T4 is live. Tests first. (The tests now log in with the cookie; `AuthResponse` in `@payflow/schemas` has no `token`; Swagger uses only the cookie scheme.)
- [x] T6 Update the feature files in `product/` (US-AUTH-03, US-AUTH-04), [`architecture.md`](../architecture.md) (API, token, hosting, web data fetching) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The rollout in deploy-sized steps kept production working throughout: the API accepted the cookie next to Bearer (T1), the rewrite went live unused (T3), the web app switched (T4), and only then the API dropped the token and Bearer (T5), after T4 was confirmed in the live bundle.
- Every API change started with failing tests; the suite grew from 194 to 220 tests and now logs in with the cookie, as the browser does.
- Checking on production found what local tests could not: the rate limit counting Vercel's servers instead of the visitor.

**Changed on purpose**
- Failed logins are limited per username too (Murad, 2026-12-07), with `trust proxy` 2, instead of locking Render to traffic from Vercel. Accepted cost: someone who knows a username can block its login for 15 minutes.
- Logout answers `204` with no body, so it needed no new message code. The `ORIGIN_NOT_ALLOWED` texts were written by Claude in auto mode; users of the app never see them.
- The T3 checks ran on production after merge, because Vercel previews need a Vercel login (Murad's choice). The rewrite changed nothing for users until T4.

**Surprises**
- Behind the rewrite, one computer's failed logins landed in several rate-limit counters: Vercel forwards from rotating servers, and `trust proxy` 1 took Vercel's address as the visitor.
- A GitHub Actions outage left T4's CI run queued with no jobs; afterwards it could neither be cancelled ("completed") nor re-run ("already running"). Closing and reopening the pull request started a fresh run.
- Logout can't revoke a token: the JWT is stateless, so it only removes the cookie from the browser. With the token out of page scripts' reach, a copied token is much less likely; server-side revocation (a session store or blocklist) is a possible later spec.
- The web app's `.env` is no longer needed: `VITE_API_BASE_URL` is unused and can be deleted from the Vercel dashboard.

**Next time**
- When adding a proxy hop, check how the API reads the visitor's address before going live.
- Wait-for-CI scripts should wait for the required check (`ci-ok`) itself, not only for no pending checks.
- Next on the roadmap: [010](010-refresh-tokens.md) (refresh tokens, Murad's request after this spec), then 011 (design system and layout).
