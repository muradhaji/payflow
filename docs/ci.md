# CI in PayFlow

What runs on every pull request and push to `main`, and how it decides whether a change may be merged. The workflow is [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) (CI added in [spec 001](specs/001-nx-migration.md), API tests in [003/T9](specs/003-api-contract-tests.md#tasks), split into jobs after spec 003, browser tests in [spec 018](specs/018-browser-tests.md)).

## The jobs

```mermaid
flowchart LR
    E[Pull request<br/>or push to main] --> Q[quality<br/>format + doc links]
    E --> B[build<br/>lint + build]
    E --> T[test<br/>API tests on payflow-test]
    E --> W[browser<br/>web app + API in a browser]
    Q --> G{ci-ok<br/>all succeeded?}
    B --> G
    T --> G
    W --> G
    G -- yes --> OK[Merge allowed]
    G -- no --> NO[Merge blocked]
```

| Job | Runs | Notes |
|---|---|---|
| `quality` | `npm run format:check` (Prettier), `npm run docs:links` (every link and heading link in `docs/`) | whole repo, every time |
| `build` | `npx nx affected -t lint build` | only the apps a change touches |
| `test` | `npx nx affected -t test` | only the apps a change touches; [opens the database](#access-to-the-database) for itself first; gets the `MONGO_URI_TEST` secret |
| `browser` | `npx nx affected -t e2e` ([browser tests](architecture.md#browser-tests-spec-018)) | when the web app, the API or the library is affected; [opens the database](#access-to-the-database) for itself first; gets the `MONGO_URI_TEST` secret; keeps the report of a failed run for 7 days |
| `ci-ok` | waits for the others, fails unless all of them succeeded | the **only required check** in the ruleset |

The four jobs run **in parallel**, each on its own fresh machine, so each one checks out the code and runs `npm ci` itself. The npm cache keeps that fast. The whole run takes about as long as the slowest job.

## Why the `ci-ok` gate

- **One required check.** The ruleset `protect-main` requires only `ci-ok`. Jobs can be added, renamed or removed in `ci.yml` without touching the ruleset.
- **`if: always()`.** Without it, GitHub *skips* `ci-ok` when a job before it fails, and a skipped required check can count as passing. With it, `ci-ok` always runs, prints the results (e.g. `quality, build, test, browser: failure success success success`) and fails unless all are `success`.
- **Proven** on a throwaway PR ([#31](https://github.com/muradhaji/payflow/pull/31)): a formatting break failed `quality` and `ci-ok`, while `build` and `test` passed.

## What "affected" means

`nx affected` compares a pull request with `main` (and a push to `main` with the last green commit there) and runs targets only for the apps whose files changed (or whose dependencies, like the lockfile, changed).

| A change to… | `build` checks | `test` runs | `browser` runs |
|---|---|---|---|
| `apps/api/**` | the API | the API tests | yes |
| `apps/web/**` | the web app | nothing | yes |
| `apps/web-e2e/**` | the types of the tests | nothing | yes |
| `libs/schemas/**` | everything | library and API tests | yes |
| `docs/**`, `.github/**` | nothing | nothing | no |
| root `package-lock.json` | apps whose dependencies changed | their tests | if one of them is affected |

`quality` always runs, so docs-only PRs are still checked for formatting and broken links.

The API has no lint setup yet, so `lint` checks only the web app (see [Known issues](architecture.md#known-issues)).

## From pull request to production

```mermaid
flowchart LR
    PR[Pull request] --> C1[CI: ci-ok]
    C1 -- passes --> M[Murad merges]
    M --> C2[CI on main]
    C2 -- passes --> R[Render deploys the API<br/>if apps/api or root config changed]
    M --> V[Vercel deploys the web app<br/>if @payflow/web is affected]
```

- **Render** waits for the checks on `main` (`autoDeployTrigger: checksPass` in [`render.yaml`](../render.yaml)), so a failing test also stops an API deploy.
- **Vercel** builds on its own, independent of CI; its "Ignored Build Step" skips commits that don't affect the web app.

## Access to the database

Atlas refuses unknown addresses ([spec 020](specs/020-atlas-network-access.md)), and every CI machine has a new one. So `test` and `browser` run [`allow-runner-ip.mjs`](../.github/scripts/allow-runner-ip.mjs) right before their tests, and only when there are tests to run:

1. It asks for the machine's own address.
2. It adds the address to the Atlas access list for 30 minutes, with the comment `CI <run id>`.
3. It waits until Atlas reports the entry as active, usually 20 to 50 seconds.

Atlas deletes the entry by itself, so nothing is left behind when a run is cancelled. Both jobs stop after 20 minutes, so none outlives its entry.

## Secrets

- `MONGO_URI_TEST`: repository secret (Settings → Secrets and variables → Actions). The connection string of the Atlas user `payflow-ci`, which can read and write `payflow-test` only. Only the jobs `test` and `browser` receive it.
- `ATLAS_CLIENT_ID` and `ATLAS_CLIENT_SECRET`: repository secrets. The Atlas service account `payflow-ci-network` with the role Project Network Access Manager: it can change the access list, but can't read data. Only the step that opens the database receives them. The Atlas project they belong to is in the variable `ATLAS_PROJECT_ID`, which is not secret.
- **The Atlas secret expires after a year.** The current one expires on 2027-12-25, so renew it before 2027-12-20. Without it `test` and `browser` fail, and changes to the apps can't be merged:
  1. In Atlas, open the project's service accounts, then `payflow-ci-network`, and generate a new client secret for 365 days. The old one keeps working for at most 7 days.
  2. In GitHub (Settings → Secrets and variables → Actions), update `ATLAS_CLIENT_SECRET`.
  3. Re-run a failed job, or the `test` job of an earlier run that ran tests, and update the dates above.
- Pull requests from forks get no secrets, so their API and browser tests would fail. Only Murad opens pull requests.

## Common changes

| Task | What to do |
|---|---|
| Run the checks locally | `npm run format:check`, `npm run docs:links`, `npx nx affected -t lint build test` (tests need `MONGO_URI_TEST` in `apps/api/.env`) |
| Add a job | Add it to `ci.yml` **and** to `needs:` of `ci-ok`, or it is not part of the gate. Update this file. |
| Add a browser test | Add it to `apps/web-e2e/tests/` ([how](architecture.md#browser-tests-spec-018)). |
| `browser` fails | Download `playwright-report` from the run's page; it shows every step with pictures. |
| `test` or `browser` fails with "Atlas access: …" | The machine could not add its address. The message says why: for `401` or `403`, [renew the Atlas secret](#secrets); otherwise re-run the job. |
| `test` fails with "bad auth" | The `MONGO_URI_TEST` secret is wrong. |
| `test` or `browser` fails with a timeout to the database | Look in Atlas whether the job's entry (`CI <run id>`) was there and active, then re-run the job. |
| Change the required check | Settings → Rules → Rulesets → `protect-main`. The new check must have run once before it can be selected. |
