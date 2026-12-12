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
  await page.goto('/payments/overdue');
});

test('each tab lists its payments and has its own address', async ({
  page,
}) => {
  for (const [tab, path, total, count] of [
    ['Overdue', 'overdue', '100.00', 1],
    ['This month', 'current', '100.00', 1],
    ['Unpaid', 'remaining', '300.00', 3],
    ['Paid', 'paid', '180.00', 3],
  ] as const) {
    await openTab(page, tab);
    await expect(page).toHaveURL(`/payments/${path}`);
    await expect(page.getByText(`Total ${total}`)).toBeVisible();
    // This month's payment is blocked by the overdue one: no checkbox.
    await expect(page.getByRole('main').getByRole('checkbox')).toHaveCount(
      tab === 'This month' ? 0 : count
    );
  }

  await openTab(page, 'All');
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await expect(card(page, 'Lamp')).toContainText('2 of 2 paid');

  await page.goBack();
  await expect(page).toHaveURL('/payments/paid');
});

test('the month is part of the address and survives a reload', async ({
  page,
}) => {
  await openTab(page, 'This month');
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
  await openTab(page, 'This month');
  await expect(page.getByRole('button', { name: 'Select all' })).toBeHidden();

  await page
    .getByRole('link', { name: `Mark ${monthName(-1)} as paid first` })
    .click();
  await expect(page).toHaveURL('/payments/overdue');
  await page.getByRole('main').getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Mark as paid 100.00' }).click();
  await expect(page.getByText('All caught up')).toBeVisible();

  // Not blocked any more.
  await openTab(page, 'This month');
  await expect(page.getByRole('main').getByRole('checkbox')).toHaveCount(1);
});
