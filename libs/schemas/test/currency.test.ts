import { describe, expect, it } from 'vitest';
import {
  CURRENCIES,
  currencySchema,
  DEFAULT_CURRENCY,
  hasCents,
  updateUserSchema,
} from '../src/currency.js';
import { splitAmount } from '../src/money.js';
import { buildSchedule, rebuildSchedule } from '../src/schedule.js';

describe('CURRENCIES', () => {
  it('has the 155 national currencies of ISO 4217, AZN first', () => {
    const codes = Object.keys(CURRENCIES);
    expect(codes).toHaveLength(155);
    expect(codes.every((code) => /^[A-Z]{3}$/.test(code))).toBe(true);
    expect(codes[0]).toBe('AZN');
    expect(DEFAULT_CURRENCY).toBe('AZN');
  });

  it('leaves out metal, fund, test and withdrawn codes', () => {
    for (const code of ['XAU', 'XDR', 'XTS', 'XXX', 'CHW', 'USN', 'HRK']) {
      expect(CURRENCIES).not.toHaveProperty(code);
    }
  });

  it('gives a sign, or the code when there is none or no font has it', () => {
    expect(CURRENCIES).toMatchObject({
      AZN: '₼',
      USD: '$',
      GEL: '₾',
      PLN: 'zł',
      CHF: 'CHF',
      THB: 'THB',
    });
  });
});

describe('hasCents', () => {
  it.each([
    ['AZN', true],
    ['HUF', true],
    ['KWD', true],
    ['JPY', false],
    ['KRW', false],
  ] as const)('%s: %s', (currency, expected) => {
    expect(hasCents(currency)).toBe(expected);
  });
});

describe('currencySchema and updateUserSchema', () => {
  it('accept a listed code', () => {
    expect(currencySchema.parse('USD')).toBe('USD');
    expect(updateUserSchema.parse({ currency: 'JPY' })).toEqual({
      currency: 'JPY',
    });
  });

  it.each([undefined, null, '', 'usd', 'XAU', 'toString', 5, ['USD'], {}])(
    'refuse %j with CURRENCY_INVALID',
    (currency) => {
      const result = updateUserSchema.safeParse({ currency });
      expect(result.error?.issues.map((i) => i.message)).toEqual([
        'CURRENCY_INVALID',
      ]);
    }
  );
});

describe('splitting in a currency without cents', () => {
  it('splits a whole total into whole units, the leftover on the last', () => {
    expect(splitAmount(1000, 3, 'JPY')).toEqual([333, 333, 334]);
    expect(splitAmount(1000, 3, 'AZN')).toEqual([333.33, 333.33, 333.34]);
    expect(splitAmount(1000, 3)).toEqual([333.33, 333.33, 333.34]);
  });

  it('still splits a total that has cents, e.g. from before the change', () => {
    expect(splitAmount(100.01, 2, 'JPY')).toEqual([50, 50.01]);
  });

  it('never gives a payment of 0 when the total is smaller than the count', () => {
    expect(splitAmount(2, 4, 'JPY')).toEqual([0.5, 0.5, 0.5, 0.5]);
  });

  it('reaches the schedule and its rebuild', () => {
    const amounts = (payments: { amount: number }[]) =>
      payments.map((p) => p.amount);
    expect(amounts(buildSchedule(1000, 3, '2026-01-01', 'JPY'))).toEqual([
      333, 333, 334,
    ]);
    expect(
      amounts(
        rebuildSchedule(
          1100,
          4,
          '2026-01-01',
          [{ date: '2026-01-01', amount: 100, paid: true }],
          'JPY'
        )
      )
    ).toEqual([100, 333, 333, 334]);
  });
});
