import { expect, test } from '../support/test';

test.beforeEach(async ({ page, account }) => {
  expect(account).toBeTruthy();
  await page.goto('/payments');
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Add installment' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Add installment' })
  ).toBeVisible();
});

test('an installment is split over its months and opens its details', async ({
  page,
}) => {
  await page.getByLabel('Title').fill('Phone');
  await page.getByLabel('Total amount').fill('100');
  await page.getByLabel('Number of months').fill('3');

  // The leftover cent goes to the last payment.
  for (const [number, amount] of [
    [1, '33.33'],
    [2, '33.33'],
    [3, '33.34'],
  ]) {
    await expect(page.getByLabel(`Payment ${number}, amount`)).toHaveValue(
      String(amount)
    );
  }

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Installment added.')).toBeVisible();
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toContainText('Phone');
  await expect(heading).toContainText('100.00');
  await expect(page.getByRole('img', { name: '0 of 3 paid' })).toBeVisible();
});

test('an amount with a trailing zero is accepted, also with Enter', async ({
  page,
}) => {
  await page.getByLabel('Title').fill('Headphones');
  // Enter saves from inside the field, where the number field still holds the
  // typed text: the form before spec 016 refused 262.50 here.
  await page.getByLabel('Total amount').pressSequentially('262.50');
  await page.keyboard.press('Enter');

  await expect(page.getByText('Installment added.')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('262.50');
});

test('a wrong sum is shown while typing and is not saved', async ({ page }) => {
  await page.getByLabel('Title').fill('Sofa');
  await page.getByLabel('Total amount').fill('450');
  await page.getByLabel('Number of months').fill('3');

  const first = page.getByLabel('Payment 1, amount');
  await first.fill('150.50');
  const alert = page.getByRole('main').getByRole('alert');
  await expect(alert).toContainText('450.50');
  await expect(alert).toContainText('450.00');

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL('/payments/add');

  await first.fill('150');
  await expect(alert).toBeHidden();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sofa');
});

test('a missing title and amount are shown at their fields', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Title is required.')).toBeVisible();
  await expect(page.getByText('Amount is required.')).toBeVisible();
  await expect(page.getByLabel('Title')).toBeFocused();
});

test('cancel leaves the form without saving', async ({ page }) => {
  await page.getByLabel('Title').fill('Nothing');
  await page.getByRole('link', { name: 'Cancel' }).click();
  await expect(page).toHaveURL('/payments/all');
  await expect(page.getByText('No installments yet')).toBeVisible();
});

test('typing after Tab replaces an amount instead of adding to it', async ({
  page,
}) => {
  await page.getByLabel('Total amount').fill('262.50');
  // The control before the amount; it can't get focus until the labels load.
  const addLabel = page.getByRole('button', { name: 'Add label' });
  await expect(addLabel).toBeEnabled();
  await addLabel.focus();

  // Tab selects the whole field, so the next keys replace it.
  await page.keyboard.press('Tab');
  const amount = page.getByLabel('Total amount');
  await expect(amount).toBeFocused();
  await expect(amount).toHaveValue(/^262\.50/);
  // At a person's speed: the old field lost the selection a moment later.
  await page.waitForTimeout(150);
  await page.keyboard.type('90', { delay: 50 });
  await page.keyboard.press('Tab');
  await expect(amount).toHaveValue(/^90\.00/);
});
