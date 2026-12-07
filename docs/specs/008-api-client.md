# 008 — API client and data fetching

**Status:** done (2026-12-07) · **Goal:** G3 · **Affects:** web (data fetching, auth state, error handling) · **Stories:** changes [US-AUTH](../product/auth.md) (session expiry); no other user-visible change

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **Every request is written by hand.** `apps/web/src/features/` has 10 `createAsyncThunk`s (3 auth, 7 installments). Each repeats the same `try`/`catch`, the same `rejectWithValue(… || UNKNOWN)`, and its own loading flag in the slice.
- **The cache is patched by hand.** After a change, pages dispatch `updateInstallments` or `setSelectedInstallment` with the response, or refetch everything; it is easy to forget one, and two pages can show different data.
- **The login token is stored twice:** redux-persist keeps it under `auth`, and the slice also writes it to `localStorage` as `PAYFLOW_USER`, which is where `api.ts` reads it from.
- **An expired or invalid login is not noticed.** When the token stops working (it is valid for 30 days, or the user was deleted), every request answers `401`, but the app still looks logged in and shows empty or broken pages. `store.ts` has a `TODO` for it.

## What
- **One API client** for the web app, built with **RTK Query** (part of Redux Toolkit, already installed): one definition per endpoint, typed with the request and response types from `@payflow/schemas`.
- **Queries** (list installments, one installment) cache their data, show loading and error states, and refetch when needed. **Mutations** (create, update, delete, pay/cancel, sign-up, login, delete account) mark what they change, so the affected queries refetch by themselves; no manual patching.
- **One error path:** every failed request turns into the API's error code, which the pages show with `apiErrorMessage` (spec 005), as today.
- **The token lives once**, in the Redux auth state (persisted by redux-persist); the client reads it from there. `PAYFLOW_USER` is removed.
- **Session expiry:** a `401` from the API logs the user out, goes to the login page, and shows "Your session has expired. Please log in again." (az: "Sessiyanın vaxtı bitib. Zəhmət olmasa, yenidən daxil olun.", chosen by Murad).
- **Removed:** the 10 thunks, the slices' loading flags for requests, `api.ts` and the `axios` dependency.

**Not included:** a shared `libs/api-client` package (see How), a mobile app, offline support, refreshing tokens, changing any page's look or behavior (the redesign specs on the [roadmap](../roadmap.md)), web tests beyond the manual checks.

## Done when
1. ✅ `grep -rn "createAsyncThunk\|axios" apps/web/src` finds nothing, and `axios` is gone from `apps/web/package.json`.
2. ✅ Adding, editing and deleting an installment, and paying or cancelling payments, update every page that shows it without a reload (manual check).
3. ✅ Errors show the same messages as before: a wrong login, a missing payment, an out-of-order payment, a changed installment (manual check).
4. ✅ When the API no longer accepts the stored token (invalid, expired, or its user deleted), the next request logs out, opens the login page, and shows the session message (manual check; on production with a corrupted token, by Murad). *(Reworded at close-out: deleting the account in another tab of the same browser logs both tabs out through the shared storage, so no request fails and no message shows; that is intended.)*
5. ✅ The token is stored only by redux-persist: `PAYFLOW_USER` is no longer written, and a user logged in before this change stays logged in after it.
6. ✅ After deploy, the [smoke test](../smoke-test.md) passes on production (2026-12-07; step 1 by Claude, steps 2–10 and the session checks by Murad).

## How
- **Decision 1 — RTK Query** (`createApi` from `@reduxjs/toolkit`), agreed by Murad (2026-12-03). The app already uses Redux Toolkit and redux-persist, so this adds no dependency and keeps one state tool. The alternative, TanStack Query, is equally capable but would mean two state tools (Redux for auth, TanStack for server data).
- **Decision 2 — the client lives in the web app** (`apps/web/src/api/`), not in a shared `libs/api-client` package; agreed by Murad (2026-12-03). Today only the web app talks to the API; the request and response types are already shared through `@payflow/schemas`. When the mobile app starts ([roadmap](../roadmap.md) "Later"), the endpoint definitions can move to a library then, with a known second user.
- **Base query:** `fetchBaseQuery` with the API base URL (`VITE_API_BASE_URL`, checked at start as today) and `prepareHeaders` reading the token from the auth state. A small wrapper turns errors into `{ status, code }` (the API's `message`, or `UNKNOWN` for network errors) and, on `401`, dispatches logout.
- **Cache tags:** `Installment` (list and each item by id). Mutations invalidate the tags they touch; pay/cancel invalidates the installments it changed.
- **Step by step, page by page:** the new client is added next to the thunks, each page moves over in its own task, and the thunks and `axios` are removed at the end. Every step keeps the app working.
- **Rollback:** each step is its own pull request; promote the previous Vercel deployment and revert the merge. The API does not change.

## Tasks
- [x] T1 Web: the API client (`createApi`, base query with token, error mapping to codes, `Installment` tags) added to the store, next to the existing thunks.
- [x] T2 Web: sign-up, login and delete account use the client; the token is stored only in the Redux auth state (no `PAYFLOW_USER`); a user logged in before stays logged in. Manual check.
- [x] T3 Web: the installment list and details use queries (dashboard, filter pages, details, edit form). Manual check.
- [x] T4 Web: add, edit, delete, pay and cancel use mutations with cache invalidation; the manual cache patching is removed. Manual check. (Done with T3 in one pull request: every page that reads installments also writes them, so splitting would have needed temporary bridge code. **COMPLETE** and **CANCEL** share one hook, `useSetPaymentsPaid`, and clear the selection after every request, since the list refetches either way. The edit form always loads the installment fresh, and a failed save does not refetch, so what the user typed stays in the form.)
- [x] T5 Web: session expiry on `401` (logout, login page, message with az and en texts). Manual check. (Only the token answers end the session: `TOKEN_INVALID`, `TOKEN_NOT_PROVIDED`, and `USER_NOT_FOUND` for a deleted user. A wrong password on login or delete account is also a `401`, but keeps the user logged in.)
- [x] T6 Web: remove the thunks, the request loading flags, `api.ts`, `THUNKS` and `axios`. (The whole installments slice went with them: after T3/T4 nothing read it.)
- [x] T7 Update the feature files in `product/` (auth: session expiry), [`architecture.md`](../architecture.md) (web data fetching) and `roadmap.md`; run the smoke test; set status to `done`.

## Retro

**Went well**
- The client went in next to the thunks (T1) and the pages moved over in small steps, so every merge left the app working; the old code was removed only once nothing used it (T6).
- Browser checks with throwaway users caught two regressions before merge (a failed edit save resetting the form, a selection keeping a deleted payment).
- T1–T6 ran in auto mode at Murad's request, one PR at a time, merged only after green checks.

**Changed on purpose**
- T3 and T4 were one pull request: every page that reads installments also changes them, so splitting needed bridge code.
- **COMPLETE** and **CANCEL** clear the selection after every request, also after an error, because the list refetches either way.
- Only token answers (`TOKEN_INVALID`, `TOKEN_NOT_PROVIDED`, `USER_NOT_FOUND`) end the session; a wrong password is also a `401` but keeps the user logged in.
- The whole installments slice was removed, not only its loading flags: nothing read it after T4.

**Surprises**
- The API answers a deleted user with `401 USER_NOT_FOUND`, not `TOKEN_INVALID`; the first T5 draft missed it.
- RTK Query invalidates tags after a failed mutation too; for the edit form this reset what the user typed, so the update invalidates only on success.
- Deleting from the details page refetches the deleted installment once (`404`) just before leaving the page; harmless, left as is.
- Murad's two-tab check (delete the account in one tab, reload the other) showed no session message: the delete clears the login shared by both tabs, so no request fails. Intended; done-when 4 was reworded. A corrupted token on production did show the message.
- The spec counted 12 thunks; there were 10 (3 auth, 7 installments).
- Two old auth bugs were fixed for free: logout now clears the cache, and a login error no longer shows on **Sign up**.
- T6 failed CI once on formatting: a `sed` edit after Prettier. Run Prettier last.

**Next time**
- Run `npm run format:check` before pushing, not only lint and build.
- Murad raised that the token belongs in an `httpOnly` cookie, not in `localStorage`: next on the roadmap is 009 (login in an `httpOnly` cookie), then 010 (design system and layout).
