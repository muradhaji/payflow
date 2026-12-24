# 020 — Close the database to the open internet

**Status:** approved · **Goal:** G2 · **Affects:** infra (Atlas, GitHub Actions) · **Stories:** none change

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **Anyone on the internet can try to log in to the database.** The Atlas access list contains `0.0.0.0/0`, which means every address. Only the database passwords and TLS protect the data, so one leaked connection string is enough to read or delete everything in production.
- It was opened on purpose in [spec 002](002-backend-hardening.md#retro), because the addresses of three users keep changing: GitHub's CI machines, Render and Murad's computer. It has been a [known issue](../architecture.md#known-issues) since.

## What
- **`0.0.0.0/0` is gone.** The access list holds only:

  | Who | Entry | How long |
  |---|---|---|
  | The API on Render | Render's outbound ranges for this service | permanent |
  | CI | the address of the machine running the tests, added by the job itself | 30 minutes, then Atlas deletes it |
  | Murad's computer | its current address, added by hand | up to 7 days |

- **CI opens its own way in.** The jobs `test` and `browser` add their machine's address before the tests, and only when there are tests to run.
- **After this, a leaked connection string is useless** from an ordinary computer.

**What stays open:** Render's ranges are [shared by all its customers in the region](https://render.com/docs/outbound-ip-addresses), so someone with a Render service in Oregon **and** a password could still connect. Closing that needs addresses of our own, which Render sells only on paid plans.

**Not included:** changes to the apps; paid plans; moving the API or the database; new database users or passwords; a script for Murad's own address.

## Done when
1. The access list has no `0.0.0.0/0`, and the only permanent entries are Render's ranges.
2. A connection from an address that is not on the list is refused (tried from Murad's computer with its entry removed).
3. With `0.0.0.0/0` gone, a pull request that runs the API and browser tests passes `ci-ok`, and so does the run on `main` after the merge.
4. Two CI runs at the same time both pass.
5. An entry added by CI is gone an hour later, also when the run was cancelled.
6. A pull request that changes only `docs/` adds no entry.
7. After a **restart** of the API on Render, the [smoke test](../smoke-test.md) passes, and it passes again the next day, after the API has slept.
8. The whole CI still takes at most 5 minutes in a normal run.

## How

**Checked before writing this** (2026-12-25, in the documentation of Atlas, Render and GitHub; nothing has been tried yet):
- Atlas entries can [delete themselves](https://www.mongodb.com/docs/api/doc/atlas-admin-api-v2/operation/operation-creategroupaccesslistentry) at a set time, and Atlas [reports when an entry is active](https://www.mongodb.com/docs/api/doc/atlas-admin-api-v2/operation/operation-getgroupaccessliststatus).
- GitHub [advises against](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#ip-addresses) allowing all addresses of its machines: other customers use them too.

**Two things only Murad can see, checked first (T1).** Either can change the plan:
- **When the Render workspace was created.** Oregon services in workspaces from before 23 January 2022 have [no fixed ranges](https://render.com/docs/outbound-ip-addresses). Then the API needs a new workspace first, and this spec stops until that is decided.
- **Whether Atlas limits its administration API to known addresses** (Organization Settings → **Require IP Access List for the Atlas Administration API**). It is [on by default](https://www.mongodb.com/docs/atlas/configure-api-access/) for organizations created in the Atlas website. CI's address is never known in advance, so it must be off. This is a real loosening: CI's key then works from any address. See the next point for what it can do.

**The key for CI**
- A **service account** of the project, with the role **Project Network Access Manager** only. It can change network settings; it cannot read data, users or passwords. If it leaks, someone could open the list again, which is today's situation, and would still need a database password.
- Not an API key: Atlas calls those [legacy](https://www.mongodb.com/docs/atlas/api/api-authentication/).
- **Its secret expires** after [at most 365 days](https://www.mongodb.com/docs/atlas/tutorial/rotate-service-account-secrets/). Then `test` and `browser` fail and nothing can be merged until Murad makes a new one. The script says so in plain words, and [`ci.md`](../ci.md) gets the date and the steps.
- Stored in GitHub as the secrets `ATLAS_CLIENT_ID` and `ATLAS_CLIENT_SECRET`, and the variable `ATLAS_PROJECT_ID`. Only the step that adds the address receives them, not `npm ci` or the tests.

**The script** `.github/scripts/allow-runner-ip.mjs`, plain Node without packages:
1. Ask `https://checkip.amazonaws.com` for the machine's address. Stop unless the answer is exactly one IPv4 address, so a wrong answer can never add a range.
2. Get a token, add the address with the comment `CI <run id>` and an end 30 minutes from now.
3. Wait until Atlas reports it `ACTIVE`, at most 2 minutes, then stop with a clear message.

- **Try again on errors:** Atlas [does not accept additions at the same time](https://www.mongodb.com/docs/api/doc/atlas-admin-api-v2/operation/operation-creategroupaccesslistentry), and `test` and `browser` start together. Up to 5 tries with a growing, random pause.
- **No removal at the end**, unlike the first idea in [Known issues](../architecture.md#known-issues). The end time also works when a run is cancelled or crashes, and one job can't remove an address another job still needs. The cost is an entry that lives up to 30 minutes; both jobs get a time limit of 20 minutes, so none outlives its entry.
- **An own script** instead of a ready-made action: about 60 lines, and no stranger's code gets the key.

**The order matters: `0.0.0.0/0` goes last.** While it is there, every step can be tried without breaking anything. CI and production are only truly proven once it is gone, so:
1. Add Render's ranges and merge the CI change. Check in Atlas that the entries appear and become active.
2. At a quiet moment, Murad deletes `0.0.0.0/0`, with a screenshot of the list first.
3. **Restart the API at once.** Connections that are already open [can stay open](https://www.mongodb.com/docs/atlas/security/ip-access-list/), so without a restart the site could look fine and fail hours later.
4. Smoke test, then a pull request that runs all tests.

**Rollback:** add `0.0.0.0/0` again in Atlas (Network Access → Add IP Address) and restart the API on Render. It takes a few minutes and needs no deploy. The site is down until then, because the API stops when it can't reach the database.

**Living with it afterwards**
- On a new network, the local API and tests can't connect until Murad clicks **Add Current IP Address** in Atlas. The error looks like a TLS or timeout problem, not like a refusal; [`architecture.md`](../architecture.md#local-development) will say so.
- If Render changes its ranges, the API can't connect after its next start. [`architecture.md`](../architecture.md#databases) will name this as the first thing to check.

## Tasks
- [x] T1 (Murad) Look up when the Render workspace was created, the outbound ranges of `payflow-api` (**Connect** → **Outbound**), and the Atlas setting above. Decide on turning it off. Result: the ranges are `74.220.48.0/24` and `74.220.56.0/24`, and the setting was already off.
- [x] T2 (Murad) Atlas: create the service account `payflow-ci-network` with the role **Project Network Access Manager** and a secret for 365 days. GitHub: add the two secrets and the variable. Atlas: add Render's ranges, with the comment `Render Oregon`.
- [ ] T3 CI: the script, its step in `test` and `browser`, and the 20-minute limit. `test` first asks whether any tests are affected, as `browser` does. Prove it on a throwaway pull request that also touches the API, because a change in `.github/` alone runs no tests: entries appear, become active, and two runs at once pass.
- [ ] T4 (Murad, with Claude) Close it: add the address of Murad's computer, delete `0.0.0.0/0`, restart the API on Render, run the smoke test. Then check the other points of "Done when".
- [ ] T5 Update [`architecture.md`](../architecture.md) (databases, local development, Known issues), [`ci.md`](../ci.md) (the step, secrets, yearly renewal, the row about timeouts) and `roadmap.md`; set status to `done`.
