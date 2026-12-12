import type { Currency } from './currency.js';
import { splitAmount, sumAmounts } from './money.js';

// The monthly schedule of an installment (spec 007): one payment per month
// from the start date, on the same day of the month (or the month's last day,
// e.g. 31 January → 28 February). Dates are YYYY-MM-DD strings (spec 006).

// A date some months later, e.g. ('2026-01-31', 1) → '2026-02-28'.
export const addMonths = (date: string, months: number): string => {
  const [year, month, day] = date.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
};

// A new schedule: the total split evenly, the leftover on the last payment.
export const buildSchedule = (
  total: number,
  monthCount: number,
  startDate: string,
  currency?: Currency
): { date: string; amount: number }[] =>
  splitAmount(total, monthCount, currency).map((amount, i) => ({
    date: addMonths(startDate, i),
    amount,
  }));

export interface SchedulePayment {
  _id?: string;
  date: string;
  amount: number;
  paid: boolean;
  paidDate?: string | null;
}

// The schedule after the total or the month count changed. Payments are paid
// in order (spec 007), so the paid ones are the first months: they stay as
// they are, and what is left of the total is split over the remaining months.
// Unpaid months keep the id of the unpaid payment they replace, in order.
// With no month or nothing left to split, only the paid payments remain.
export const rebuildSchedule = <T extends SchedulePayment>(
  total: number,
  monthCount: number,
  startDate: string,
  payments: T[],
  currency?: Currency
): (T | SchedulePayment)[] => {
  const sorted = [...payments].sort((a, b) => a.date.localeCompare(b.date));
  const paid = sorted.filter((p) => p.paid);
  const unpaid = sorted.filter((p) => !p.paid);
  const months = monthCount - paid.length;
  const rest = sumAmounts([total, ...paid.map((p) => -p.amount)]);

  if (months <= 0 || rest <= 0) return paid;

  const rebuilt = splitAmount(rest, months, currency).map((amount, i) => ({
    ...(unpaid[i]?._id ? { _id: unpaid[i]._id } : {}),
    date: addMonths(startDate, paid.length + i),
    amount,
    paid: false,
    paidDate: null,
  }));

  return [...paid, ...rebuilt];
};
