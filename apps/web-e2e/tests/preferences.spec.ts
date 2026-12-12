import type { Page } from '@playwright/test';

import { addInstallment } from '../support/data';
import { expect, test } from '../support/test';

// The menu's name depends on the language; the icon button is the last one.
const openMenu = (page: Page) =>
  page.getByRole('button', { name: /^(Account|Hesab|Menu|Menyu)$/ }).click();

const menu = (page: Page) => page.getByRole('dialog');

test('the language changes the page and survives a reload', async ({
  page,
}) => {
  await page.goto('/login');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('lang', 'en');

  await openMenu(page);
  await menu(page).getByText('Azərbaycanca').click();
  await expect(html).toHaveAttribute('lang', 'az');
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(
    'Log in'
  );

  await page.reload();
  await expect(html).toHaveAttribute('lang', 'az');
});

test('the theme follows the device until one is chosen', async ({ page }) => {
  const scheme = page.locator('html');
  const isDark = (dark: boolean) =>
    expect(scheme).toHaveAttribute(
      'data-mantine-color-scheme',
      dark ? 'dark' : 'light'
    );

  await page.goto('/');
  await isDark(false);
  await page.emulateMedia({ colorScheme: 'dark' });
  await isDark(true);

  await openMenu(page);
  await menu(page).getByText('Light', { exact: true }).click();
  await isDark(false);
  await page.reload();
  await isDark(false);

  await openMenu(page);
  await menu(page).getByText('Auto', { exact: true }).click();
  await isDark(true);
});

test('the currency changes every amount after a dialog', async ({
  page,
  api,
}) => {
  const id = await addInstallment(api, {
    title: 'Phone',
    amount: 1000,
    months: 3,
    from: 1,
  });
  await page.goto(`/payments/details/${id}`);
  const left = page.getByRole('heading', { level: 1 });
  await expect(left).toContainText('3,000.00 ₼');

  const choose = async (code: string) => {
    await openMenu(page);
    await page.getByLabel('Currency').selectOption(code);
  };
  const dialog = page.getByRole('dialog', { name: 'Change currency to' });

  await choose('USD');
  await expect(dialog).toContainText('3,000.00 ₼ will show as $3,000.00');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(left).toContainText('₼');

  await choose('USD');
  await dialog.getByRole('button', { name: 'Change' }).click();
  await expect(page.getByText('Currency changed to USD.')).toBeVisible();
  await expect(left).toContainText('$3,000.00');
  await page.reload();
  await expect(left).toContainText('$3,000.00');

  // No cents in yen, and the installment itself is unchanged.
  await choose('JPY');
  await dialog.getByRole('button', { name: 'Change' }).click();
  await expect(left).toContainText('¥3,000');
  await expect(left).not.toContainText('.00');
});
