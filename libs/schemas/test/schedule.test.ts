import { describe, expect, it } from 'vitest';
import { addMonths, buildSchedule, rebuildSchedule } from '../src/schedule.js';

describe('addMonths', () => {
  it.each([
    ['2026-11-15', 3, '2027-02-15'],
    ['2026-01-31', 1, '2026-02-28'],
    ['2028-01-31', 1, '2028-02-29'],
    ['2026-01-31', 2, '2026-03-31'],
    ['2026-03-31', 1, '2026-04-30'],
  ])(
    '%s + %i months = %s (the day is kept or moved to the month end)',
    (date, months, expected) => {
      expect(addMonths(date, months)).toBe(expected);
    }
  );
});

describe('buildSchedule', () => {
  it('splits the total evenly, one payment per month, leftover on the last', () => {
    expect(buildSchedule(100, 3, '2026-01-01')).toEqual([
      { date: '2026-01-01', amount: 33.33 },
      { date: '2026-02-01', amount: 33.33 },
      { date: '2026-03-01', amount: 33.34 },
    ]);
  });

  it('splits amounts that are not exact as floats evenly', () => {
    expect(buildSchedule(0.57, 3, '2026-01-31').map((p) => p.amount)).toEqual([
      0.19, 0.19, 0.19,
    ]);
  });

  it('keeps the day of the month, or its end', () => {
    expect(buildSchedule(300, 3, '2026-01-31').map((p) => p.date)).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
    ]);
  });
});

describe('rebuildSchedule', () => {
  const payment = (
    id: string,
    date: string,
    amount: number,
    paid: boolean
  ) => ({
    _id: id,
    date,
    amount,
    paid,
    paidDate: paid ? '2026-01-20T10:00:00.000Z' : null,
  });
  // 400 over 4 months, January and February paid.
  const twoPaid = [
    payment('a', '2026-01-01', 100, true),
    payment('b', '2026-02-01', 100, true),
    payment('c', '2026-03-01', 100, false),
    payment('d', '2026-04-01', 100, false),
  ];

  it('keeps the paid months as they are and splits the rest over the unpaid ones, keeping their ids', () => {
    expect(rebuildSchedule(500, 4, '2026-01-01', twoPaid)).toEqual([
      twoPaid[0],
      twoPaid[1],
      {
        _id: 'c',
        date: '2026-03-01',
        amount: 150,
        paid: false,
        paidDate: null,
      },
      {
        _id: 'd',
        date: '2026-04-01',
        amount: 150,
        paid: false,
        paidDate: null,
      },
    ]);
  });

  it('adds new months after the paid ones; only months beyond the old ones get no id', () => {
    const result = rebuildSchedule(500, 5, '2026-01-01', twoPaid);
    expect(result.map((p) => [p._id, p.date, p.amount, p.paid])).toEqual([
      ['a', '2026-01-01', 100, true],
      ['b', '2026-02-01', 100, true],
      ['c', '2026-03-01', 100, false],
      ['d', '2026-04-01', 100, false],
      [undefined, '2026-05-01', 100, false],
    ]);
  });

  it('drops unpaid months when the month count shrinks', () => {
    expect(rebuildSchedule(300, 3, '2026-01-01', twoPaid)).toEqual([
      twoPaid[0],
      twoPaid[1],
      {
        _id: 'c',
        date: '2026-03-01',
        amount: 100,
        paid: false,
        paidDate: null,
      },
    ]);
  });

  it('keeps only the paid months when no month or no amount is left for the rest', () => {
    expect(rebuildSchedule(500, 2, '2026-01-01', twoPaid)).toEqual(
      twoPaid.slice(0, 2)
    );
    expect(rebuildSchedule(200, 4, '2026-01-01', twoPaid)).toEqual(
      twoPaid.slice(0, 2)
    );
  });

  it('works when nothing is paid yet', () => {
    const none = twoPaid.map((p) => ({ ...p, paid: false, paidDate: null }));
    expect(
      rebuildSchedule(300, 3, '2026-01-01', none).map((p) => [p._id, p.amount])
    ).toEqual([
      ['a', 100],
      ['b', 100],
      ['c', 100],
    ]);
  });
});
