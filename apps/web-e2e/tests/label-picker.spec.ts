import type { APIRequestContext, Page } from '@playwright/test';

import { addInstallment, addLabel, storedLabels } from '../support/data';
import { expect, test } from '../support/test';

const PREDEFINED = [
  ...['#3A9A55', '#2F6FD0', '#6A4BD6', '#C93A7E'],
  ...['#D04A33', '#E07A2E', '#C99A12', '#6B7886'],
];

const search = (page: Page) => page.getByLabel('Find or create a label');
const openPicker = (page: Page) =>
  page.getByRole('button', { name: 'Add label' }).click();
const removeButton = (page: Page, name: string) =>
  page.getByRole('button', { name: `Remove label ${name}` });

const installments = async (api: APIRequestContext) =>
  (await (await api.get('/api/installments')).json()) as {
    _id: string;
    title: string;
    labels: string[];
  }[];

test('add: labels are chosen, created and saved with the installment', async ({
  page,
  api,
}) => {
  const home = await addLabel(api, 'Home');
  await addLabel(api, 'Work');
  await page.goto('/payments/add');
  await page.getByLabel('Title').fill('Phone');
  await page.getByLabel('Total amount').fill('100');

  await openPicker(page);
  await expect(search(page)).toBeFocused();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(removeButton(page, 'Home')).toBeVisible();

  // Searching ignores case; an existing name offers no second one.
  await search(page).fill('hOM');
  await expect(
    page.getByRole('button', { name: 'Work', exact: true })
  ).toBeHidden();
  await search(page).fill('HOME');
  await expect(
    page.getByRole('button', { name: /^Create label/ })
  ).toBeHidden();

  // Enter creates the label and does not save the form.
  await search(page).fill('Travel');
  await search(page).press('Enter');
  await expect(removeButton(page, 'Travel')).toBeVisible();
  await expect(search(page)).toHaveValue('');
  await expect(page).toHaveURL('/payments/add');
  expect(await installments(api)).toEqual([]);

  await search(page).fill('Gifts');
  await page.getByRole('button', { name: 'Create label “Gifts”' }).click();
  await expect(removeButton(page, 'Gifts')).toBeVisible();
  await removeButton(page, 'Gifts').click();
  await expect(removeButton(page, 'Gifts')).toBeHidden();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(search(page)).toBeHidden();

  // What was typed before is still there.
  await expect(page.getByLabel('Title')).toHaveValue('Phone');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Installment added.')).toBeVisible();

  const labels = await storedLabels(api);
  expect(labels.map(({ name }) => name)).toEqual([
    'Home',
    'Work',
    'Travel',
    'Gifts',
  ]);
  for (const { color } of labels.slice(2)) {
    expect(color).toMatch(/^#[0-9A-F]{6}$/);
    expect(PREDEFINED).not.toContain(color);
  }
  expect((await installments(api))[0].labels).toEqual([home, labels[2]._id]);
});

test('edit: creating a label keeps what was typed, and labels can be removed', async ({
  page,
  api,
}) => {
  const home = await addLabel(api, 'Home');
  const id = await addInstallment(api, {
    title: 'Phone',
    amount: 100,
    months: 2,
    from: 0,
    labels: [home],
  });
  await page.goto(`/payments/edit/${id}`);
  await page.getByLabel('Title').fill('Phone 2');

  await openPicker(page);
  await search(page).fill('Travel');
  await search(page).press('Enter');
  await expect(removeButton(page, 'Travel')).toBeVisible();
  await removeButton(page, 'Home').click();
  await expect(page.getByLabel('Title')).toHaveValue('Phone 2');

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Installment saved.')).toBeVisible();
  const travel = (await storedLabels(api))[1];
  expect(await installments(api)).toMatchObject([
    { title: 'Phone 2', labels: [travel._id] },
  ]);
});

test.describe('details', () => {
  let home: string;
  let id: string;

  const labelNames = async (api: APIRequestContext) => {
    const labels = await storedLabels(api);
    const [{ labels: ids }] = await installments(api);
    return ids.map((id) => labels.find(({ _id }) => _id === id)?.name);
  };

  test.beforeEach(async ({ page, api }) => {
    home = await addLabel(api, 'Home');
    await addLabel(api, 'Work');
    id = await addInstallment(api, {
      title: 'Phone',
      amount: 100,
      months: 3,
      from: -1,
      paid: 1,
    });
    await page.goto(`/payments/details/${id}`);
  });

  test('labels are saved at once, also two quick changes', async ({
    page,
    api,
  }) => {
    await expect(page.getByText('No labels yet.')).toBeVisible();
    await openPicker(page);

    // Slow answers: the second click has to wait for the first save.
    await page.route('**/api/installments/*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 700));
      await route.continue();
    });
    const work = page.getByRole('button', { name: 'Work', exact: true });
    await page.getByRole('button', { name: 'Home', exact: true }).click();
    await expect(removeButton(page, 'Home')).toBeVisible();
    await expect(work).toBeDisabled();
    await work.click();
    await expect(removeButton(page, 'Work')).toBeVisible();

    await expect.poll(() => labelNames(api)).toEqual(['Home', 'Work']);
    await expect(removeButton(page, 'Home')).toBeEnabled();
    await expect(page.getByText('changed elsewhere')).toBeHidden();

    await search(page).fill('Travel');
    await search(page).press('Enter');
    await expect(removeButton(page, 'Travel')).toBeVisible();
    await expect
      .poll(() => labelNames(api))
      .toEqual(['Home', 'Work', 'Travel']);
    await expect(removeButton(page, 'Home')).toBeEnabled();
    await removeButton(page, 'Home').click();
    await expect.poll(() => labelNames(api)).toEqual(['Work', 'Travel']);

    // Nothing else changed.
    await page.reload();
    await expect(page.getByRole('img', { name: '1 of 3 paid' })).toBeVisible();
    await expect(removeButton(page, 'Travel')).toBeVisible();
  });

  test('a change made elsewhere is not overwritten, and is shown', async ({
    page,
    api,
  }) => {
    await openPicker(page);
    const [stored] = (await (await api.get('/api/installments')).json()) as [
      { __v: number },
    ];
    const other = await api.put(`/api/installments/${id}`, {
      data: {
        ...stored,
        title: 'Phone 2',
        labels: [home],
        version: stored.__v,
      },
    });
    expect(other.status()).toBe(200);

    await page.getByRole('button', { name: 'Work', exact: true }).click();
    await expect(page.getByText('changed elsewhere')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Phone 2'
    );
    await expect(removeButton(page, 'Home')).toBeVisible();
    await expect(removeButton(page, 'Work')).toBeHidden();
    expect(await labelNames(api)).toEqual(['Home']);
  });
});
