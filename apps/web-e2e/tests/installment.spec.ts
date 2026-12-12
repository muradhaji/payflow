import { addInstallment } from '../support/data';
import { expect, test } from '../support/test';

let details: string;

test.beforeEach(async ({ page, api }) => {
  const id = await addInstallment(api, {
    title: 'Phone',
    amount: 100,
    months: 4,
    from: -2,
    paid: 2,
  });
  details = `/payments/details/${id}`;
  await page.goto(details);
});

test('edit: paid months stay, the rest is split again', async ({ page }) => {
  await page.getByRole('link', { name: 'Edit' }).click();

  await expect(page.getByLabel('First payment')).toBeDisabled();
  for (const [number, locked] of [
    [1, true],
    [2, true],
    [3, false],
  ] as const) {
    const amount = page.getByLabel(`Payment ${number}, amount`);
    await expect(amount).toBeEnabled({ enabled: !locked });
  }

  await page.getByLabel('Title').fill('Phone 2');
  await page.getByLabel('Total amount').fill('500');
  await expect(page.getByLabel('Payment 1, amount')).toHaveValue('100.00');
  await expect(page.getByLabel('Payment 3, amount')).toHaveValue('150.00');

  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL(details);
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toContainText('Phone 2');
  await expect(heading).toContainText('300.00');
});

test('edit: fewer months than are paid is refused at once', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'Edit' }).click();
  await page.getByLabel('Number of months').fill('1');
  await expect(page.getByText('At least 2 month(s) required.')).toBeVisible();

  await page.getByRole('link', { name: 'Cancel' }).click();
  await expect(page).toHaveURL(details);
  await expect(page.getByRole('img', { name: '2 of 4 paid' })).toBeVisible();
});

test('delete asks first, then opens the list', async ({ page }) => {
  const remove = page.getByRole('button', { name: 'Delete' });
  const dialog = page.getByRole('dialog', { name: 'Delete Phone?' });

  await remove.click();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();

  await remove.click();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL('/payments/all');
  await expect(page.getByText('No installments yet')).toBeVisible();

  await page.goto(details);
  await expect(page.getByText('Installment not found')).toBeVisible();
});
