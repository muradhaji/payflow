import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

// The tabs of the Payments page (spec 022), in order. Each name is also the
// tab's address: /payments/all, /payments/remaining, …
export const PAYMENT_TABS = ['all', 'remaining', 'current', 'paid'] as const;

export type PaymentTab = (typeof PAYMENT_TABS)[number];

/** Whether a tab lists a payment; `month` (YYYY-MM) is only for `current`. */
export const isListed = (
  tab: PaymentTab,
  payment: MonthlyPayment,
  month: string
): boolean => {
  switch (tab) {
    case 'all':
      return true;
    case 'remaining':
      return !payment.paid;
    case 'current':
      return !payment.paid && dayjs(payment.date).isSame(month, 'month');
    case 'paid':
      return payment.paid;
  }
};
