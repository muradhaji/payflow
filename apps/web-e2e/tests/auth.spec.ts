import type { Page } from '@playwright/test';

import { expect, test, type Account } from '../support/test';

const openMenu = (page: Page) =>
  page.getByRole('button', { name: 'Account', exact: true }).click();

// Not a notification, which is an alert too but outside the page's content.
const formError = (page: Page) => page.getByRole('main').getByRole('alert');

const logIn = async (page: Page, { username, password }: Account) => {
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.locator('form').getByRole('button', { name: 'Log in' }).click();
};

test('sign up shows its field errors, then opens the first page', async ({
  page,
  credentials,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Get started' }).click();

  const create = page.getByRole('button', { name: 'Create account' });
  await create.click();
  await expect(page.getByText('Username is required.')).toBeVisible();
  await expect(
    page.getByText('Password is required.', { exact: true })
  ).toBeVisible();

  await page.getByLabel('Username').fill(credentials.username);
  await page.getByLabel('Password', { exact: true }).fill(credentials.password);
  await page.getByLabel('Confirm password').fill('Different1');
  await create.click();
  await expect(page.getByText('Passwords must match.')).toBeVisible();

  await page.getByLabel('Confirm password').fill(credentials.password);
  await create.click();
  await expect(
    page.getByRole('heading', { name: 'Add your first installment' })
  ).toBeVisible();
});

test('a taken username is refused', async ({ page, account }) => {
  await page.context().clearCookies();
  await page.goto('/');
  await page.evaluate(() => localStorage.removeItem('persist:auth'));
  await page.goto('/signup');

  await page.getByLabel('Username').fill(account.username);
  await page.getByLabel('Password', { exact: true }).fill(account.password);
  await page.getByLabel('Confirm password').fill(account.password);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(formError(page)).toHaveText('Username already exists.');
});

test('log out, then log in with a wrong and the right password', async ({
  page,
  account,
}) => {
  await page.goto('/payments');
  await openMenu(page);
  await page.getByRole('button', { name: 'Log out', exact: true }).click();
  await expect(page).toHaveURL('/login');

  await logIn(page, { ...account, password: 'Wrongpass1' });
  await expect(formError(page)).toHaveText('Incorrect username or password.');

  await logIn(page, account);
  await expect(page).toHaveURL('/payments');

  // The login survives a reload, and the stored user matches the cookie.
  await page.reload();
  await openMenu(page);
  await expect(page.getByRole('dialog')).toContainText(account.username);
});

test('a logged-in user does not see the login and sign-up pages', async ({
  page,
  account,
}) => {
  expect(account).toBeTruthy();
  for (const path of ['/login', '/signup']) {
    await page.goto(path);
    await expect(page).toHaveURL('/payments');
  }
  await page.goto('/');
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page).toHaveURL('/payments');
});

test('a logged-out visitor is sent to the login page', async ({ page }) => {
  await page.goto('/payments/overdue');
  await expect(page).toHaveURL('/login');
});

test('a login that ended on the server opens the login page with a message', async ({
  page,
  account,
}) => {
  await page.goto('/payments');
  await expect(
    page.getByRole('heading', { name: 'Add your first installment' })
  ).toBeVisible();

  // As when another device logs out everywhere.
  await page.context().clearCookies();
  await page.goto('/payments/all');
  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('status')).toHaveText(
    'Your session has expired. Please log in again.'
  );

  await logIn(page, account);
  await expect(page).toHaveURL('/payments');
});

test('delete the account: not with a wrong password', async ({
  page,
  account,
}) => {
  await page.goto('/payments');
  await openMenu(page);
  await page.getByRole('button', { name: 'Delete account' }).click();

  const dialog = page.getByRole('dialog', { name: 'Delete account?' });
  await dialog.getByLabel('Password').fill('Wrongpass1');
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Incorrect password.')).toBeVisible();

  await dialog.getByLabel('Password').fill(account.password);
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL('/login');
  await expect(dialog).toBeHidden();

  await logIn(page, account);
  await expect(formError(page)).toHaveText('Incorrect username or password.');
});
