# Smoke test

A short look at production after a release that changes the app. The [browser tests](architecture.md#browser-tests-spec-018) check everything else on every pull request; this checks what they can't: that Vercel, Render and the production database work together.

Use a throwaway account, e.g. `smoketest01`, with a password you keep in your password manager. Do not write the password here.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the [production site](https://payflow-live.vercel.app). The first request may take up to 60 s while the free Render API wakes up. | The home page loads |
| 2 | Log in, or sign up the first time | The dashboard opens |
| 3 | Add an installment that starts this month, with a new label | Its details open with the label, and the dashboard shows it under **Due now** and **By label** |
| 4 | Press **Mark as paid** in **Due now**, then **Undo** | The amount left goes down and up again |
| 5 | Delete the installment, delete the label on **Labels**, log out | The home or login page shows |

Now and then also on an iPhone: the browser tests run in Chromium only, and iPhones use Safari's engine.

## Results

The results until [spec 017](specs/017-home-and-login.md) are in the [long version](archive/smoke-test-2026.md).

| Date | After | Result |
|---|---|---|
| 2026-12-24 | [spec 021](specs/021-labels.md) | Passed |
| 2026-12-24 | [spec 022](specs/022-simpler-payments.md) | Passed |
| 2026-12-25 | [spec 020](specs/020-atlas-network-access.md), after closing the database | Passed |
