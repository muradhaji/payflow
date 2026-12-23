import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

// The tabs of the Payments page (spec 022), in order. Each name is also the
// tab's address: /payments/all, /payments/remaining, …
export const PAYMENT_TABS = ['all', 'remaining', 'current', 'paid'] as const;

export type PaymentTab = (typeof PAYMENT_TABS)[number];

/**
 * How many payments a closed card shows, or null when the tab has no closed
 * cards: on Unpaid the overdue ones and the next one, on Paid the latest.
 */
export const shownWhenClosed = (
  tab: PaymentTab,
  payments: MonthlyPayment[]
): number | null => {
  if (tab === 'paid') return 1;
  if (tab !== 'remaining') return null;
  return (
    payments.filter((p) => dayjs(p.date).isBefore(dayjs(), 'month')).length + 1
  );
};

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
      return dayjs(payment.date).isSame(month, 'month');
    case 'paid':
      return payment.paid;
  }
};
