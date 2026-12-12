// Payments are paid and cancelled in order (spec 007): in each installment,
// the paid payments are always its earliest months, with no gap. Paying goes
// forward from the oldest unpaid month; cancelling goes back from the latest
// paid one. Months are ordered by their YYYY-MM-DD date.

interface OrderedPayment {
  _id: string;
  date: string;
  paid: boolean;
}

const byDate = <T extends OrderedPayment>(payments: T[]) =>
  [...payments].sort((a, b) => a.date.localeCompare(b.date));

// True when no unpaid month comes before a paid one.
export const isPaidInOrder = (payments: OrderedPayment[]): boolean => {
  const sorted = byDate(payments);
  const firstUnpaid = sorted.findIndex((p) => !p.paid);
  return firstUnpaid === -1 || sorted.slice(firstUnpaid).every((p) => !p.paid);
};

// The ids to pay together with this month: every unpaid month up to it.
export const payRange = (
  payments: OrderedPayment[],
  paymentId: string
): string[] => {
  const unpaid = byDate(payments).filter((p) => !p.paid);
  const end = unpaid.findIndex((p) => p._id === paymentId);
  return end === -1 ? [] : unpaid.slice(0, end + 1).map((p) => p._id);
};

// The ids to cancel together with this month: every paid month from it on.
export const cancelRange = (
  payments: OrderedPayment[],
  paymentId: string
): string[] => {
  const paid = byDate(payments).filter((p) => p.paid);
  const start = paid.findIndex((p) => p._id === paymentId);
  return start === -1 ? [] : paid.slice(start).map((p) => p._id);
};

// The unpaid month to pay before any of the listed ones, or null when they
// can be paid. A page may list only some months of an installment, e.g.
// December while October is still unpaid (spec 013).
export const blockingPayment = <T extends OrderedPayment>(
  all: T[],
  listed: OrderedPayment[]
): T | null => {
  const oldest = byDate(all).find((p) => !p.paid);
  if (!oldest || !listed.some((p) => !p.paid)) return null;
  return listed.some((p) => p._id === oldest._id) ? null : oldest;
};
