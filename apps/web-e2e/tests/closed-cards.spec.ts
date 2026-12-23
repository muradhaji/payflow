import type { Page } from '@playwright/test';

import { addInstallment } from '../support/data';
import { expect, test } from '../support/test';

const card = (page: Page, title: string) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });
const titles = (page: Page) => page.getByRole('main').locator('section h2');
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page, api }) => {
  // Sofa is added first, but its next payment is later.
  await addInstallment(api, { title: 'Sofa', amount: 50, months: 2, from: 1 });
  // Paid: 1. Unpaid: 2 overdue and 5 later ones.
  await addInstallment(api, {
    ...{ title: 'Phone', amount: 100, months: 8, from: -3, paid: 1 },
  });
  await page.goto('/payments/remaining');
});

test('a card shows the overdue payments and the next one until it is opened', async ({
  page,
}) => {
  await expect(titles(page)).toHaveText(['Phone', 'Sofa']);
  const rows = card(page, 'Phone').getByRole('checkbox');
  await expect(rows).toHaveCount(3);
  await expect(card(page, 'Phone').getByText('Overdue')).toHaveCount(2);

  const more = button(page, '4 more payments: Phone');
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await expect(button(page, '1 more payment: Sofa')).toBeVisible();
  await more.click();
  await expect(rows).toHaveCount(7);

  // Marking keeps the card open.
  await rows.first().check();
  await page.getByRole('button', { name: 'Mark as paid 100.00' }).click();
  await expect(page.getByText('1 payment marked as paid.')).toBeVisible();
  await expect(rows).toHaveCount(6);

  await button(page, 'Show fewer: Phone').click();
  await expect(rows).toHaveCount(2);
});

test('Select all also takes hidden payments, and closed cards say so', async ({
  page,
}) => {
  await expect(page.getByText('Total 800.00')).toBeVisible();
  await button(page, 'Select all').click();
  await expect(
    page.getByRole('button', { name: 'Mark as paid 800.00' })
  ).toBeEnabled();
  await expect(button(page, '1 more payment, selected: Sofa')).toBeVisible();

  await button(page, '4 more payments, selected: Phone').click();
  const rows = card(page, 'Phone').getByRole('checkbox');
  await rows.nth(5).uncheck();
  await button(page, 'Show fewer: Phone').click();
  await expect(
    button(page, '4 more payments, 2 selected: Phone')
  ).toBeVisible();

  // Unticking a shown payment also unticks the hidden later ones.
  await rows.nth(2).uncheck();
  await expect(button(page, '4 more payments: Phone')).toBeVisible();

  await button(page, 'Select all').click();
  await page.getByRole('button', { name: 'Mark as paid 800.00' }).click();
  await expect(page.getByText('9 payments marked as paid.')).toBeVisible();
  await expect(page.getByText('All caught up')).toBeVisible();
});

test('Paid shows the latest payment first', async ({ page, api }) => {
  await addInstallment(api, {
    ...{ title: 'Lamp', amount: 40, months: 3, from: -2, paid: 3 },
  });
  await page.goto('/payments/paid');

  // Lamp was paid up to this month, Phone only for the first one.
  await expect(titles(page)).toHaveText(['Lamp', 'Phone']);
  const rows = card(page, 'Lamp').getByRole('checkbox');
  await expect(rows).toHaveCount(1);
  await expect(card(page, 'Phone').getByRole('button')).toHaveCount(0);

  // The shown one is the only one that can be marked alone.
  await rows.check();
  await expect(
    page.getByRole('button', { name: 'Mark as unpaid 40.00' })
  ).toBeEnabled();
  await button(page, '2 more payments: Lamp').click();
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(1)).not.toBeChecked();
});
