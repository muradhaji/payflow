import type { Page } from '@playwright/test';

import { addInstallment, monthFromNow, monthName } from '../support/data';
import { expect, test } from '../support/test';

const openTab = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Payments' })
    .getByRole('link', { name, exact: true })
    .click();

const card = (page: Page, title: string) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });

test.beforeEach(async ({ page, api }) => {
  await addInstallment(api, {
    title: 'Phone',
    amount: 100,
    months: 4,
    from: -2,
    paid: 1,
  });
  await addInstallment(api, {
    title: 'Lamp',
    amount: 40,
    months: 2,
    from: -2,
    paid: 2,
  });
  await page.goto('/payments/remaining');
});

test('each tab lists its payments and has its own address', async ({
  page,
}) => {
  for (const [tab, path, total, count] of [
    ['All', 'all', '480.00', 0],
    ['Unpaid', 'remaining', '300.00', 2],
    ['By month', 'current', '100.00', 0],
    ['Paid', 'paid', '180.00', 2],
  ] as const) {
    await openTab(page, tab);
    await expect(page).toHaveURL(`/payments/${path}`);
    await expect(page.getByText(`Total ${total}`)).toBeVisible();
    // Nothing to tick on All; this month's payment is blocked by the overdue
    // one; the other two hide a payment each.
    await expect(page.getByRole('main').getByRole('checkbox')).toHaveCount(
      count
    );
  }

  await openTab(page, 'All');
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await expect(card(page, 'Lamp')).toContainText('2 of 2 paid');
  // The cards start right under the total.
  const total = await page.getByText('Total 480.00').boundingBox();
  const first = await card(page, 'Phone').boundingBox();
  expect(first!.y - (total!.y + total!.height)).toBeLessThan(24);

  await page.goBack();
  await expect(page).toHaveURL('/payments/paid');
});

test('the month is part of the address and survives a reload', async ({
  page,
}) => {
  await openTab(page, 'By month');
  await page.getByRole('button', { name: 'Next month' }).click();

  const next = `/payments/current?month=${monthFromNow(1)}`;
  await expect(page).toHaveURL(next);
  await page.reload();
  await expect(page.getByText(`${monthName(1)} `)).toBeVisible();
  await expect(page.getByText('Total 100.00')).toBeVisible();

  // The last month with a payment is the last one to go to.
  await expect(page.getByRole('button', { name: 'Next month' })).toBeDisabled();
  await page.goBack();
  await expect(page).toHaveURL('/payments/current');
});

test('mark as paid, undo, and mark as unpaid', async ({ page }) => {
  await openTab(page, 'Unpaid');
  await page.getByRole('button', { name: '1 more payment: Phone' }).click();
  const boxes = page.getByRole('main').getByRole('checkbox');

  // A later month also takes the earlier unpaid ones (spec 007).
  await boxes.nth(1).check();
  await expect(boxes.nth(0)).toBeChecked();
  await expect(boxes.nth(2)).not.toBeChecked();

  await page.getByRole('button', { name: 'Mark as paid 200.00' }).click();
  await expect(page.getByText('2 payments marked as paid.')).toBeVisible();
  await expect(boxes).toHaveCount(1);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(boxes).toHaveCount(3);

  await openTab(page, 'Paid');
  await card(page, 'Lamp')
    .getByRole('button', { name: /Select all/ })
    .click();
  await page.getByRole('button', { name: 'Mark as unpaid 80.00' }).click();
  await expect(page.getByText('2 payments marked as unpaid.')).toBeVisible();
  // It would not bring back the paid dates (spec 013).
  await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden();
  await expect(card(page, 'Lamp')).toBeHidden();
});

test('a blocked payment names the month to pay first and leads there', async ({
  page,
}) => {
  await openTab(page, 'By month');
  await expect(page.getByRole('button', { name: 'Select all' })).toBeHidden();

  await page
    .getByRole('link', { name: `Mark ${monthName(-1)} as paid first` })
    .click();
  await expect(page).toHaveURL('/payments/remaining');
  await page.getByRole('main').getByRole('checkbox').first().check();
  await page.getByRole('button', { name: 'Mark as paid 100.00' }).click();
  await expect(page.getByText('1 payment marked as paid.')).toBeVisible();

  // Not blocked any more.
  await openTab(page, 'By month');
  await expect(page.getByRole('main').getByRole('checkbox')).toHaveCount(1);
});

test('Payments in the menu opens All', async ({ page }) => {
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Payments' })
    .click();
  await expect(page).toHaveURL('/payments/all');
});

test('By month also shows what is already paid', async ({ page }) => {
  const main = page.getByRole('main');
  const selectAll = page.getByRole('button', { name: 'Select all' });
  const markPaid = page.getByRole('button', { name: /^Mark as paid/ });

  // Last month: Phone is overdue, Lamp is paid.
  await openTab(page, 'By month');
  await page.getByRole('button', { name: 'Previous month' }).click();
  await expect(page.getByText('Total 140.00')).toBeVisible();
  await expect(main.locator('section h2')).toHaveText(['Phone', 'Lamp']);
  await expect(main.getByRole('checkbox')).toHaveCount(1);
  await expect(
    card(page, 'Lamp').getByRole('img', { name: 'Paid' })
  ).toBeVisible();
  await expect(card(page, 'Lamp')).toContainText('Paid: ');

  // Select all takes only what can be marked.
  await selectAll.click();
  await page.getByRole('button', { name: 'Mark as paid 100.00' }).click();
  await expect(page.getByText('1 payment marked as paid.')).toBeVisible();

  // Nothing is left to pay in this month, nor in the one before.
  await expect(main.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByText('Total 140.00')).toBeVisible();
  await expect(selectAll).toBeHidden();
  await expect(markPaid).toBeHidden();
  await page.getByRole('button', { name: 'Previous month' }).click();
  await expect(
    card(page, 'Phone').getByRole('img', { name: 'Paid' })
  ).toBeVisible();
  await expect(markPaid).toBeHidden();
});
