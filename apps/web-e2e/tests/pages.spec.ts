import AxeBuilder from '@axe-core/playwright';
import type { APIRequestContext, Page } from '@playwright/test';

import { addInstallment, addLabel } from '../support/data';
import { expect, test } from '../support/test';

// Every page in both themes: readable colors, labels and the other rules of
// axe, and nothing wider than the screen.
const checkPage = async (page: Page) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveAttribute(
      'data-mantine-color-scheme',
      colorScheme
    );
    // Colors fade from one theme to the other; axe must see the final ones.
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== 'running')
    );

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const found = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ target, failureSummary }) =>
        [colorScheme, id, target.join(' '), failureSummary].join(' | ')
      )
    );
    expect.soft(found).toEqual([]);
  }

  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
};

for (const [name, path] of [
  ['home', '/'],
  ['log in', '/login'],
  ['sign up', '/signup'],
  ['not found', '/nothing/here'],
]) {
  test(`${name} is accessible`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await checkPage(page);
  });
}

const addData = async (api: APIRequestContext) => {
  await addInstallment(api, {
    title: 'Lamp',
    amount: 40,
    months: 2,
    from: -2,
    paid: 2,
  });
  const labels = [
    await addLabel(api, 'W'.repeat(30), '#0E8FA8'),
    await addLabel(api, 'Home'),
    await addLabel(api, 'Work', '#C9C930'),
  ];
  // A long title and amount, with overdue, due, paid and later months.
  return addInstallment(api, {
    labels,
    title: 'Apartment renovation with a new kitchen',
    amount: 123456.78,
    months: 5,
    from: -2,
    paid: 1,
  });
};

for (const [name, path] of [
  ['dashboard', ''],
  ['by month', '/current'],
  ['unpaid', '/remaining'],
  ['unpaid without a label', '/remaining?labels=none'],
  ['paid', '/paid'],
  ['all', '/all'],
  ['details', '/details/:id'],
  ['edit', '/edit/:id'],
  ['add', '/add'],
]) {
  test(`${name} is accessible`, async ({ page, api }) => {
    const id = await addData(api);
    await page.goto(`/payments${path.replace(':id', id)}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await checkPage(page);
  });
}

// The 8 colors and others from the ends of the range, a long name without
// spaces, and a random color in the form.
test('labels is accessible', async ({ page, api }) => {
  const colors = [
    ...['#3A9A55', '#2F6FD0', '#6A4BD6', '#C93A7E'],
    ...['#D04A33', '#E07A2E', '#C99A12', '#6B7886'],
    ...['#C9C930', '#30C9C9', '#1C1CA8', '#A81CA8'],
  ];
  for (const [i, color] of colors.entries()) {
    await addLabel(api, `${i}${'W'.repeat(28)}`, color);
  }
  await page.goto('/labels');
  await page.getByRole('button', { name: /^Edit label 8W/ }).click();
  await expect(page.getByRole('heading', { name: 'Edit label' })).toBeVisible();
  await page.getByRole('button', { name: 'Random', exact: true }).click();
  await checkPage(page);

  await page.getByRole('button', { name: /^Delete label 8W/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await checkPage(page);
});

test('a chosen label filter is accessible', async ({ page, api }) => {
  await addData(api);
  await page.goto('/payments/remaining');
  const labels = page.getByRole('group', { name: 'Labels' });
  await labels.getByRole('button', { name: /^WWW/ }).click();
  await labels.getByRole('button', { name: 'Work' }).click();
  await labels.getByRole('button', { name: 'No label' }).click();
  await expect(labels.getByRole('button', { name: 'Clear' })).toBeVisible();
  await checkPage(page);
});

test('an open and a closed card with selected payments are accessible', async ({
  page,
  api,
}) => {
  await addData(api);
  await page.goto('/payments/remaining');
  await page.getByRole('button', { name: 'Select all', exact: true }).click();
  await expect(
    page.getByRole('button', { name: /^2 more payments, selected/ })
  ).toBeVisible();
  await checkPage(page);

  await page.getByRole('button', { name: /^2 more payments/ }).click();
  await expect(page.getByRole('main').getByRole('checkbox')).toHaveCount(4);
  await checkPage(page);
});

test('the label input is accessible', async ({ page, api }) => {
  await addLabel(api, 'W'.repeat(30), '#0E8FA8');
  await addLabel(api, 'Home');
  await page.goto('/payments/add');
  await page.getByRole('button', { name: 'Add label' }).click();
  await page.getByRole('button', { name: /^WWW/ }).click();
  await expect(
    page.getByRole('button', { name: /^Remove label WWW/ })
  ).toBeVisible();
  await page.getByLabel('Find or create a label').fill('Hom');
  await expect(
    page.getByRole('button', { name: 'Create label “Hom”' })
  ).toBeVisible();
  await checkPage(page);
});

test('the account menu and the dialogs are accessible', async ({
  page,
  api,
}) => {
  const id = await addData(api);
  await page.goto(`/payments/details/${id}`);

  await page.getByRole('button', { name: 'Account', exact: true }).click();
  await expect(page.getByLabel('Currency')).toBeVisible();
  await checkPage(page);

  await page.getByRole('button', { name: 'Delete account' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Delete account?' })
  ).toBeVisible();
  await checkPage(page);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();

  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(
    page.getByRole('dialog', { name: /^Delete Apartment/ })
  ).toBeVisible();
  await checkPage(page);
});
