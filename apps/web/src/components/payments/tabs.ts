import dayjs from 'dayjs';

import type { MonthlyPayment } from '@payflow/schemas';

// The tabs of the Payments page (spec 013), in order. Each name is also the
// tab's address: /payments/overdue, /payments/current, …
export const PAYMENT_TABS = [
  'overdue',
  'current',
  'remaining',
  'paid',
  'all',
] as const;

export type PaymentTab = (typeof PAYMENT_TABS)[number];

/** Whether a tab lists a payment; `month` (YYYY-MM) is only for `current`. */
export const isListed = (
  tab: PaymentTab,
  payment: MonthlyPayment,
  month: string
): boolean => {
  switch (tab) {
    case 'overdue':
      return !payment.paid && dayjs(payment.date).isBefore(dayjs(), 'month');
    case 'current':
      return !payment.paid && dayjs(payment.date).isSame(month, 'month');
    case 'remaining':
      return !payment.paid;
    case 'paid':
      return payment.paid;
    case 'all':
      return true;
  }
};
