import type { Locator } from '@playwright/test';

import { addInstallment, addLabel } from '../support/data';
import { expect, test } from '../support/test';

// The sizes of spec 022, one of each kind: computer, then phone.
const SIZES = {
  main: [40, 44],
  other: [36, 40],
  tab: [32, 36],
  chip: [22, 22],
};

test('pills have the sizes of the design', async ({ page, api, isMobile }) => {
  const label = await addLabel(api, 'Home');
  const id = await addInstallment(api, {
    title: 'Phone',
    amount: 100,
    months: 3,
    from: 0,
    labels: [label],
  });

  const expectHeight = async (pill: Locator, kind: keyof typeof SIZES) => {
    await expect(pill).toBeVisible();
    const height = SIZES[kind][isMobile ? 1 : 0];
    expect((await pill.boundingBox())?.height).toBeCloseTo(height, 0);

    // On phones the area to tap goes on around the pill, up to 44px. Links
    // and buttons only: a chip is just text.
    if (!isMobile || kind === 'chip') return;
    const reaches = await pill.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const middle = top + height / 2;
      return [middle - 21, middle + 21].map((y) =>
        element.contains(document.elementFromPoint(left + width / 2, y))
      );
    });
    expect(reaches).toEqual([true, true]);
  };

  await page.goto('/payments/remaining');
  const main = page.getByRole('main');
  await expectHeight(
    main.getByRole('link', { name: 'Paid', exact: true }),
    'tab'
  );
  await expectHeight(
    main.getByRole('button', { name: 'Home', exact: true }),
    'other'
  );
  await expectHeight(
    main.getByRole('button', { name: 'Select all', exact: true }),
    'other'
  );
  await expectHeight(
    main
      .getByRole('link', { name: /^Phone/ })
      .getByText('Home')
      .locator('..'),
    'chip'
  );

  await page.goto(`/payments/details/${id}`);
  await expectHeight(
    page.getByRole('link', { name: 'Back to payments' }),
    'other'
  );
  await page.goto('/payments/add');
  await expectHeight(page.getByRole('button', { name: 'Save' }), 'main');
  await expectHeight(page.getByRole('link', { name: 'Cancel' }), 'main');
});
