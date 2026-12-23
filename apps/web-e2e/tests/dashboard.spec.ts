import { addInstallment, addLabel } from '../support/data';
import { expect, test } from '../support/test';

test('the first page leads to the form', async ({ page, account }) => {
  expect(account).toBeTruthy();
  await page.goto('/payments');
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Add installment' })
    .click();
  await expect(page).toHaveURL('/payments/add');
});

test.describe('with installments', () => {
  test.beforeEach(async ({ page, api }) => {
    // Left: 3 × 100 (two of them due) + 2 × 50 (one due). Paid: 100 + 80.
    await addInstallment(api, {
      title: 'Phone',
      amount: 100,
      months: 4,
      from: -2,
      paid: 1,
    });
    await addInstallment(api, {
      title: 'Sofa',
      amount: 50,
      months: 2,
      from: 0,
    });
    await addInstallment(api, {
      title: 'Lamp',
      amount: 40,
      months: 2,
      from: -2,
      paid: 2,
    });
    await page.goto('/payments');
  });

  test('shows what is left, what is paid and the amount of each tab', async ({
    page,
  }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      '400.00'
    );
    await expect(page.getByText('180.00 of 580.00')).toBeVisible();

    const card = (name: string) =>
      page.getByRole('main').getByRole('link', { name });
    await expect(card('Overdue 17%')).toContainText('100.00');
    await expect(card('This month 26%')).toContainText('150.00');
    await expect(card('Unpaid 69%')).toContainText('400.00');
    await expect(card('Paid 31%')).toContainText('180.00');
    await expect(card('All 100%')).toContainText('580.00');

    // There is no Overdue tab: Unpaid starts with those payments.
    await card('Overdue 17%').click();
    await expect(page).toHaveURL('/payments/remaining');
  });

  test('Almost finished shows the 3 installments closest to their end', async ({
    page,
    api,
  }) => {
    const label = await addLabel(api, 'Home');
    // As far as Phone (1 of 4), but with less left; then the closest one.
    await addInstallment(api, {
      ...{ title: 'Desk', amount: 10, months: 4, from: 0, paid: 1 },
      labels: [label],
    });
    await addInstallment(api, {
      ...{ title: 'Bed', amount: 900, months: 3, from: -1, paid: 2 },
    });
    await page.reload();

    const block = page
      .locator('section')
      .filter({ has: page.getByRole('heading', { name: 'Almost finished' }) });
    await expect(block.getByRole('link')).toHaveText([
      'See all (4)',
      /^Bed2 of 3 paid900\.00$/,
      /^Desk1 of 4 paid30\.00$/,
      /^Phone1 of 4 paid300\.00$/,
      '1 finished',
    ]);

    await block.getByRole('link', { name: 'See all (4)' }).click();
    await expect(page).toHaveURL('/payments/all');
  });

  test('marks everything that is due as paid, and undoes it', async ({
    page,
  }) => {
    const due = page
      .locator('section')
      .filter({ has: page.getByRole('heading', { name: 'Due now' }) });
    const left = page.getByRole('heading', { level: 1 });

    await expect(due.getByText('Overdue since')).toHaveCount(1);
    await due.getByRole('button', { name: 'Mark as paid 250.00' }).click();
    await expect(page.getByText('3 payments marked as paid.')).toBeVisible();
    await expect(due.getByText('Nothing is due this month.')).toBeVisible();
    await expect(left).toContainText('150.00');

    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByText('Undone.')).toBeVisible();
    await expect(left).toContainText('400.00');
    await expect(
      due.getByRole('button', { name: 'Mark as paid 250.00' })
    ).toBeVisible();
  });
});

test('without labels there is no By label block', async ({ page, api }) => {
  await addLabel(api, 'Unused');
  await addInstallment(api, { title: 'Lamp', amount: 10, months: 2, from: 0 });
  await page.goto('/payments');
  await expect(
    page.getByRole('heading', { name: 'Almost finished' })
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'By label' })).toBeHidden();
});

test('By label shows what is left per label and opens its payments', async ({
  page,
  api,
}) => {
  const home = await addLabel(api, 'Home');
  const work = await addLabel(api, 'Work', '#0E8FA8');
  await addLabel(api, 'Unused');
  await addInstallment(api, {
    title: 'Phone',
    amount: 100,
    months: 4,
    from: -1,
    paid: 1,
    labels: [home, work],
  });
  await addInstallment(api, {
    title: 'Sofa',
    amount: 50,
    months: 2,
    from: 0,
    labels: [home],
  });
  await addInstallment(api, { title: 'Lamp', amount: 10, months: 2, from: 0 });
  await page.goto('/payments');

  const block = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'By label' }) });
  // Phone counts under both of its labels: 300 + 100 and 300.
  await expect(block.getByRole('link', { name: /^Home/ })).toContainText(
    /400\.00.*2 installments, 20% paid/
  );
  await expect(block.getByRole('link', { name: /^Work/ })).toContainText(
    /300\.00.*1 installment, 25% paid/
  );
  await expect(block.getByRole('link', { name: /^No label/ })).toContainText(
    /20\.00.*1 installment, 0% paid/
  );
  await expect(block.getByText('Unused')).toBeHidden();

  await block.getByRole('link', { name: /^No label/ }).click();
  await expect(page.getByText('Total 20.00')).toBeVisible();
  await page.goBack();
  await block.getByRole('link', { name: /^Work/ }).click();
  await expect(page).toHaveURL(`/payments/remaining?labels=${work}`);
  await expect(page.getByText('Total 300.00')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sofa' })).toBeHidden();
});

test('By label keeps its place while the labels load', async ({
  page,
  api,
}) => {
  const home = await addLabel(api, 'Home');
  await addInstallment(api, {
    ...{ title: 'Phone', amount: 100, months: 4, from: 0 },
    labels: [home],
  });
  await addInstallment(api, { title: 'Lamp', amount: 10, months: 2, from: 0 });

  let answer = () => {};
  const held = new Promise<void>((resolve) => (answer = resolve));
  await page.route('**/api/labels', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/payments');

  const block = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'By label' }) });
  await expect(block).toBeVisible();
  // Nothing to click or to read out until the names are there.
  await expect(block.locator('[inert]')).toBeVisible();
  const before = await block.boundingBox();

  answer();
  await expect(block.getByRole('link', { name: /^Home/ })).toBeVisible();
  await expect(block.locator('[inert]')).toHaveCount(0);
  expect(await block.boundingBox()).toEqual(before);
});
