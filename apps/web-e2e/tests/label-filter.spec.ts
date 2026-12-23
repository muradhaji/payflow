import type { Page } from '@playwright/test';

import {
  addInstallment,
  addLabel,
  monthFromNow,
  monthName,
} from '../support/data';
import { expect, test } from '../support/test';

const filter = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Labels' })
    .getByRole('button', { name, exact: true });
const card = (page: Page, title: string) =>
  page.getByRole('heading', { name: title, exact: true });
const expectCards = async (page: Page, shown: string[]) => {
  for (const title of ['Phone', 'Sofa', 'Lamp']) {
    await expect(card(page, title)).toBeVisible({
      visible: shown.includes(title),
    });
  }
};
const openTab = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Payments' })
    .getByRole('link', { name, exact: true })
    .click();

let home: string;

test.beforeEach(async ({ page, api }) => {
  home = await addLabel(api, 'Home');
  const work = await addLabel(api, 'Work', '#0E8FA8');
  await addLabel(api, 'Unused');
  const months = { months: 3, from: 0 };
  await addInstallment(api, {
    ...{ title: 'Phone', amount: 100, labels: [home, work] },
    ...months,
  });
  await addInstallment(api, {
    ...{ title: 'Sofa', amount: 50, labels: [home] },
    ...months,
  });
  await addInstallment(api, { title: 'Lamp', amount: 10, ...months });
  await page.goto('/payments/remaining');
});

test('the filter shows installments with any of the labels', async ({
  page,
}) => {
  await expectCards(page, ['Phone', 'Sofa', 'Lamp']);
  await expect(page.getByText('Total 480.00')).toBeVisible();
  await expect(filter(page, 'Unused')).toBeHidden();

  await filter(page, 'Work').click();
  await expect(filter(page, 'Work')).toHaveAttribute('aria-pressed', 'true');
  await expectCards(page, ['Phone']);
  await expect(page.getByText('Total 300.00')).toBeVisible();

  await filter(page, 'No label').click();
  await expectCards(page, ['Phone', 'Lamp']);
  await filter(page, 'Work').click();
  await expectCards(page, ['Lamp']);

  await filter(page, 'Clear').click();
  await expectCards(page, ['Phone', 'Sofa', 'Lamp']);
  await expect(page).toHaveURL('/payments/remaining');
});

test('the filter stays with the tab, the month, a reload and Back', async ({
  page,
}) => {
  await filter(page, 'Work').click();
  await expectCards(page, ['Phone']);

  await openTab(page, 'By month');
  await expectCards(page, ['Phone']);
  await page.getByRole('button', { name: 'Next month' }).click();
  await expect(page).toHaveURL(new RegExp(`month=${monthFromNow(1)}`));
  await expectCards(page, ['Phone']);
  await expect(filter(page, 'Work')).toHaveAttribute('aria-pressed', 'true');

  // Next month is blocked by this one; its link keeps the filter too.
  await page
    .getByRole('link', { name: `Mark ${monthName(0)} as paid first` })
    .click();
  await expectCards(page, ['Phone']);

  // The total of All is the full price of the installments it shows.
  await openTab(page, 'All');
  await expectCards(page, ['Phone']);
  await expect(page.getByText('Total 300.00')).toBeVisible();
  await page.reload();
  await expectCards(page, ['Phone']);

  await filter(page, 'Clear').click();
  await expectCards(page, ['Phone', 'Sofa', 'Lamp']);
  await expect(page.getByText('Total 480.00')).toBeVisible();
  await page.goBack();
  await expectCards(page, ['Phone']);
});

test('changing the filter empties the selection', async ({ page }) => {
  await page.getByRole('button', { name: 'Select all', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Mark as paid 480.00' })
  ).toBeEnabled();

  await filter(page, 'Work').click();
  await expect(
    page.getByRole('button', { name: 'Mark as paid', exact: true })
  ).toBeDisabled();

  await page.getByRole('button', { name: 'Select all', exact: true }).click();
  await page.getByRole('button', { name: 'Mark as paid 300.00' }).click();
  await expect(page.getByText('3 payments marked as paid.')).toBeVisible();
  await expect(page.getByText('No matching installments')).toBeVisible();

  await filter(page, 'Clear').click();
  await expect(page.getByText('Total 180.00')).toBeVisible();
});

test('an unknown label in the address is ignored', async ({ page }) => {
  await page.goto(`/payments/remaining?labels=${'a'.repeat(24)}`);
  await expectCards(page, ['Phone', 'Sofa', 'Lamp']);
  await expect(filter(page, 'Clear')).toBeHidden();
});

test('without labels there is no filter', async ({ page, api }) => {
  for (const { _id } of (await (await api.get('/api/labels')).json()) as {
    _id: string;
  }[]) {
    await api.delete(`/api/labels/${_id}`);
  }
  await page.reload();
  await expectCards(page, ['Phone', 'Sofa', 'Lamp']);
  await expect(page.getByRole('group', { name: 'Labels' })).toBeHidden();
});

test('the old address of Overdue opens Unpaid with the filter', async ({
  page,
}) => {
  await page.goto(`/payments/overdue?labels=${home}`);
  await expect(page).toHaveURL(`/payments/remaining?labels=${home}`);
  await expectCards(page, ['Phone', 'Sofa']);
});

test('the month and the labels share a row on a computer', async ({
  page,
  isMobile,
}) => {
  await openTab(page, 'By month');
  const month = page.getByRole('button', { name: 'Next month' });
  const top = async (locator: typeof month) => (await locator.boundingBox())!.y;
  await expect(filter(page, 'Home')).toBeVisible();
  expect((await top(filter(page, 'Home'))) === (await top(month))).toBe(
    !isMobile
  );
});
