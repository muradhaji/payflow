// Money in AZN as numbers with at most 2 decimals (spec 006). All money
// arithmetic goes through these helpers, in whole qəpiks (1 AZN = 100 qəpik),
// so floating-point results like 0.1 + 0.2 = 0.30000000000000004 never leak.

// AZN → whole qəpiks, e.g. 33.33 → 3333.
export const toQepiks = (azn: number): number => Math.round(azn * 100);

// Whole qəpiks → AZN, e.g. 3333 → 33.33.
export const fromQepiks = (qepiks: number): number => qepiks / 100;

// True for 33.33 and 0.1; false for 300.001 or 100.005.
export const hasAtMostTwoDecimals = (azn: number): boolean =>
  Math.abs(azn * 100 - toQepiks(azn)) < 1e-6;

// The sum of AZN amounts, added up in qəpiks.
export const sumAmounts = (amounts: number[]): number =>
  fromQepiks(amounts.reduce((sum, azn) => sum + toQepiks(azn), 0));

// Splits a total evenly over `count` payments, rounded down to the qəpik; the
// leftover qəpiks go to the last payment (US-INST-01).
// 100 over 3 → [33.33, 33.33, 33.34].
export const splitAmount = (total: number, count: number): number[] => {
  const qepiks = toQepiks(total);
  const base = Math.floor(qepiks / count);
  return Array.from({ length: count }, (_, i) =>
    fromQepiks(i === count - 1 ? qepiks - base * (count - 1) : base)
  );
};
