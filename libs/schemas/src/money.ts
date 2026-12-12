import { DEFAULT_CURRENCY, hasCents, type Currency } from './currency.js';

// Money as numbers with at most 2 decimals (spec 006). All money arithmetic
// goes through these helpers, in whole minor units (the currency's smallest
// unit, e.g. 1 AZN = 100 minor units), so floating-point results like
// 0.1 + 0.2 = 0.30000000000000004 never leak.

// Amount → whole minor units, e.g. 33.33 → 3333.
export const toMinorUnits = (amount: number): number =>
  Math.round(amount * 100);

// Whole minor units → amount, e.g. 3333 → 33.33.
export const fromMinorUnits = (minorUnits: number): number => minorUnits / 100;

// True for 33.33 and 0.1; false for 300.001 or 100.005.
export const hasAtMostTwoDecimals = (amount: number): boolean =>
  Math.abs(amount * 100 - toMinorUnits(amount)) < 1e-6;

// The sum of amounts, added up in minor units.
export const sumAmounts = (amounts: number[]): number =>
  fromMinorUnits(
    amounts.reduce((sum, amount) => sum + toMinorUnits(amount), 0)
  );

// Splits a total evenly over `count` payments, rounded down to the minor
// unit; the leftover minor units go to the last payment (US-INST-01).
// 100 over 3 → [33.33, 33.33, 33.34]. In a currency without cents (spec 012)
// the payments are whole too: 1000 JPY over 3 → [333, 333, 334]. That needs a
// whole total of at least 1 per payment; otherwise it splits into cents.
export const splitAmount = (
  total: number,
  count: number,
  currency: Currency = DEFAULT_CURRENCY
): number[] => {
  const minorUnits = toMinorUnits(total);
  const whole =
    !hasCents(currency) && Number.isInteger(total) && total >= count;
  const unit = whole ? 100 : 1;
  const base = Math.floor(minorUnits / count / unit) * unit;
  return Array.from({ length: count }, (_, i) =>
    fromMinorUnits(i === count - 1 ? minorUnits - base * (count - 1) : base)
  );
};
