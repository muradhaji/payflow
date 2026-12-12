import { describe, expect, it } from 'vitest';
import {
  blockingPayment,
  cancelRange,
  isPaidInOrder,
  payRange,
} from '../src/order.js';

// Payments are given in any order; the rule works by date.
const months = (paid: boolean[]) =>
  paid
    .map((p, i) => ({ _id: `m${i + 1}`, date: `2026-0${i + 1}-01`, paid: p }))
    .reverse();

describe('isPaidInOrder', () => {
  it.each([
    ['nothing paid', [false, false, false], true],
    ['the first months paid', [true, true, false], true],
    ['everything paid', [true, true, true], true],
    ['no payments', [], true],
    ['a later month paid first', [false, true, false], false],
    ['a gap between paid months', [true, false, true], false],
  ])('%s', (_case, paid, expected) => {
    expect(isPaidInOrder(months(paid as boolean[]))).toBe(expected);
  });
});

describe('payRange', () => {
  it('pays every unpaid month up to the chosen one', () => {
    expect(payRange(months([false, false, false, false]), 'm3')).toEqual([
      'm1',
      'm2',
      'm3',
    ]);
    expect(payRange(months([true, false, false, false]), 'm3')).toEqual([
      'm2',
      'm3',
    ]);
  });

  it('pays nothing for a month that is already paid or unknown', () => {
    expect(payRange(months([true, false]), 'm1')).toEqual([]);
    expect(payRange(months([true, false]), 'x')).toEqual([]);
  });
});

describe('cancelRange', () => {
  it('cancels every paid month from the chosen one to the last paid', () => {
    expect(cancelRange(months([true, true, true, false]), 'm2')).toEqual([
      'm2',
      'm3',
    ]);
    expect(cancelRange(months([true, true, false]), 'm2')).toEqual(['m2']);
  });

  it('cancels nothing for a month that is unpaid or unknown', () => {
    expect(cancelRange(months([true, false]), 'm2')).toEqual([]);
    expect(cancelRange(months([true, false]), 'x')).toEqual([]);
  });
});

describe('blockingPayment', () => {
  const listed = (all: ReturnType<typeof months>, ...ids: string[]) =>
    all.filter((p) => ids.includes(p._id));

  it('is the oldest unpaid month when the listed ones come after it', () => {
    const all = months([true, false, false, false]);
    expect(blockingPayment(all, listed(all, 'm4'))?._id).toBe('m2');
    expect(
      blockingPayment([...all].reverse(), listed(all, 'm3', 'm4'))?._id
    ).toBe('m2');
  });

  it('is null when the oldest unpaid month is listed', () => {
    const all = months([true, false, false]);
    expect(blockingPayment(all, listed(all, 'm2'))).toBeNull();
    expect(blockingPayment(all, all.slice(1))).toBeNull();
  });

  it('is null when no listed month is unpaid', () => {
    const all = months([true, false]);
    expect(blockingPayment(all, listed(all, 'm1'))).toBeNull();
    expect(blockingPayment(all, [])).toBeNull();
    expect(
      blockingPayment(months([true, true]), months([true, true]))
    ).toBeNull();
  });
});
