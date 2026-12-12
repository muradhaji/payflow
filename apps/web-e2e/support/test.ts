import { randomBytes, randomInt } from 'node:crypto';
import {
  test as base,
  expect,
  request,
  type APIRequestContext,
} from '@playwright/test';

export { expect };

export interface Account {
  username: string;
  password: string;
}

// The API allows 10 sign-ups per address in 15 minutes. Every test sends its
// own invented address, which the API reads as it does behind Vercel (spec
// 009), so no limit has to be switched off.
const inventedAddress = () => ({
  'X-Forwarded-For': [
    '10',
    randomInt(256),
    randomInt(256),
    randomInt(256),
  ].join('.'),
});

/** A new username and password that meet the sign-up rules. */
const newAccount = (): Account => ({
  username: `e${randomBytes(6).toString('hex')}`,
  password: `Pw1${randomBytes(6).toString('hex')}`,
});

const deleteAccount = async (baseURL: string, account: Account) => {
  const api = await request.newContext({
    baseURL,
    extraHTTPHeaders: inventedAddress(),
  });
  const login = await api.post('/api/auth/login', { data: account });
  // 401: the test deleted the account itself, or never created it.
  if (login.status() !== 401) {
    expect(login.status()).toBe(200);
    const { password } = account;
    const answer = await api.delete('/api/auth/me', { data: { password } });
    expect(answer.status()).toBe(200);
  }
  await api.dispose();
};

interface Fixtures {
  /** Credentials nobody has used; the account is deleted after the test. */
  credentials: Account;
  /** A signed-up account, logged in on `page`. */
  account: Account;
  /** The API with the login of `page`, to prepare data. */
  api: APIRequestContext;
}

export const test = base.extend<Fixtures>({
  // eslint-disable-next-line no-empty-pattern
  extraHTTPHeaders: async ({}, use) => {
    await use(inventedAddress());
  },

  credentials: async ({ baseURL }, use) => {
    const account = newAccount();
    await use(account);
    await deleteAccount(baseURL!, account);
  },

  account: async ({ page, credentials }, use) => {
    // Signs up through the API, then stores the user as the web app does.
    const answer = await page
      .context()
      .request.post('/api/auth/signup', { data: credentials });
    expect(answer.status()).toBe(201);
    const user = await answer.text();

    await page.addInitScript((user) => {
      // Once per test: a later logout must stay a logout.
      if (sessionStorage.getItem('e2e-login')) return;
      sessionStorage.setItem('e2e-login', 'done');
      localStorage.setItem(
        'persist:auth',
        JSON.stringify({
          user,
          _persist: JSON.stringify({ version: 1, rehydrated: true }),
        })
      );
    }, user);

    await use(credentials);
  },

  api: async ({ page, account }, use) => {
    expect(account.username).toBeTruthy();
    await use(page.context().request);
  },
});
