import type { Page } from '@playwright/test';

import { addInstallment, addLabel, storedLabels } from '../support/data';
import { expect, test } from '../support/test';

const PREDEFINED = [
  'Green',
  'Blue',
  'Violet',
  'Pink',
  'Red',
  'Orange',
  'Amber',
  'Slate',
];

const swatches = (page: Page) =>
  page.getByRole('group', { name: 'Colour' }).locator('[aria-pressed]');
const names = (page: Page) =>
  swatches(page).evaluateAll((all) =>
    all.map((one) => one.getAttribute('aria-label'))
  );
const selected = (page: Page) =>
  page.getByRole('group', { name: 'Colour' }).locator('[aria-pressed="true"]');
const randomButton = (page: Page) =>
  page.getByRole('button', { name: 'Random', exact: true });
const nameField = (page: Page) => page.getByLabel('Name', { exact: true });

// On phones the form opens with a button; on wide screens it is always there.
const openNewLabel = async (page: Page, isMobile: boolean) => {
  if (isMobile) await page.getByRole('button', { name: 'New label' }).click();
  await expect(page.getByRole('heading', { name: 'New label' })).toBeVisible();
};

test('a label is created, changed and deleted', async ({
  page,
  api,
  isMobile,
}) => {
  await page.goto('/payments');
  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await page.getByRole('link', { name: 'Labels' }).click();
  await expect(page.getByText('No labels yet.')).toBeVisible();

  await openNewLabel(page, isMobile);
  await expect(
    page.getByRole('button', { name: 'Create label' })
  ).toBeDisabled();
  await nameField(page).fill('  Home ');
  await page.getByRole('button', { name: 'Create label' }).click();
  await expect(page.getByText('Label created.')).toBeVisible();
  await expect(page.getByText('1 label', { exact: true })).toBeVisible();
  await expect(page.getByText('Not used yet')).toBeVisible();
  expect(await storedLabels(api)).toMatchObject([
    { name: 'Home', color: '#3A9A55' },
  ]);

  // The next new label starts with the next color.
  await openNewLabel(page, isMobile);
  await expect(nameField(page)).toHaveValue('');
  await expect(selected(page)).toHaveAttribute('aria-label', 'Blue');

  await page.getByRole('button', { name: 'Edit label Home' }).click();
  await expect(selected(page)).toHaveAttribute('aria-label', 'Green');
  await nameField(page).fill('Flat');
  await page.getByRole('button', { name: 'Pink' }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Label saved.')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Edit label Flat' })
  ).toBeVisible();
  expect(await storedLabels(api)).toMatchObject([
    { name: 'Flat', color: '#C93A7E' },
  ]);

  await page.getByRole('button', { name: 'Delete label Flat' }).click();
  await expect(page.getByText('No installment uses it.')).toBeVisible();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Delete', exact: true })
    .click();
  await expect(page.getByText('Label deleted.')).toBeVisible();
  await expect(page.getByText('No labels yet.')).toBeVisible();
  expect(await storedLabels(api)).toEqual([]);
});

test('Random adds one color before the 8, and replaces it on every click', async ({
  page,
  api,
  isMobile,
}) => {
  expect(await storedLabels(api)).toEqual([]);
  await page.goto('/labels');
  await openNewLabel(page, isMobile);
  await expect(swatches(page)).toHaveCount(8);
  expect(await names(page)).toEqual(PREDEFINED);

  const first = () =>
    swatches(page)
      .first()
      .evaluate((one) =>
        getComputedStyle(one.firstElementChild!).getPropertyValue(
          'background-color'
        )
      );
  const seen = new Set<string>();
  for (let click = 0; click < 3; click++) {
    await randomButton(page).click();
    await expect(swatches(page)).toHaveCount(9);
    expect(await names(page)).toEqual(['Random colour', ...PREDEFINED]);
    await expect(selected(page)).toHaveAttribute('aria-label', 'Random colour');
    seen.add(await first());
  }
  expect(seen.size).toBe(3);

  // It stays when another color is chosen, and can be chosen again.
  const last = await first();
  await page.getByRole('button', { name: 'Red' }).click();
  await expect(swatches(page)).toHaveCount(9);
  await expect(selected(page)).toHaveAttribute('aria-label', 'Red');
  await page.getByRole('button', { name: 'Random colour' }).click();
  expect(await first()).toBe(last);

  await nameField(page).fill('Trip');
  await nameField(page).press('Enter');
  await expect(page.getByText('Label created.')).toBeVisible();
  const [label] = await storedLabels(api);
  expect(label.color).toMatch(/^#[0-9A-F]{6}$/);

  // The next new label has only the 8; this one shows its own color first.
  await openNewLabel(page, isMobile);
  await expect(swatches(page)).toHaveCount(8);
  await page.getByRole('button', { name: 'Edit label Trip' }).click();
  await expect(swatches(page)).toHaveCount(9);
  await expect(selected(page)).toHaveAttribute('aria-label', 'Random colour');
  expect(await first()).toBe(last);
});

test('a name that exists or is too long is refused in the form', async ({
  page,
  api,
  isMobile,
}) => {
  await addLabel(api, 'Home');
  await page.goto('/labels');
  await openNewLabel(page, isMobile);
  const create = page.getByRole('button', { name: 'Create label' });

  await nameField(page).fill(' hOME');
  await expect(
    page.getByText('A label with this name already exists.')
  ).toBeVisible();
  await expect(create).toBeDisabled();

  await nameField(page).fill('x'.repeat(31));
  await expect(page.getByText('Use at most 30 characters.')).toBeVisible();
  await expect(create).toBeDisabled();

  await nameField(page).fill('Home 2');
  await expect(create).toBeEnabled();
});

test('deleting a used label says how many installments use it', async ({
  page,
  api,
}) => {
  const label = await addLabel(api, 'Home');
  for (const title of ['Lamp', 'Phone']) {
    await addInstallment(api, {
      title,
      amount: 10,
      months: 1,
      from: 0,
      labels: [label],
    });
  }
  await page.goto('/labels');
  await expect(page.getByText('Used by 2 installments')).toBeVisible();

  await page.getByRole('button', { name: 'Delete label Home' }).click();
  await expect(page.getByText('It is used by 2 installments.')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await storedLabels(api)).toHaveLength(1);

  await page.getByRole('button', { name: 'Delete label Home' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Delete', exact: true })
    .click();
  await expect(page.getByText('No labels yet.')).toBeVisible();
  const left = (await (await api.get('/api/installments')).json()) as {
    labels: string[];
  }[];
  expect(left.map(({ labels }) => labels)).toEqual([[], []]);
});
