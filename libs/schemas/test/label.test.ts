import { describe, expect, it } from 'vitest';
import { installmentSchema } from '../src/installment.js';
import { labelNameKey, labelSchema } from '../src/label.js';

const firstError = (body: unknown) =>
  labelSchema.safeParse(body).error?.issues[0].message;

describe('labelSchema', () => {
  it.each([
    ['H', '#3A9A55'],
    ['  Home  ', '#0E8FA8'],
    ['x'.repeat(30), '#000000'],
    [` ${'x'.repeat(30)} `, '#FFFFFF'],
  ])('accepts %j with %s', (name, color) => {
    expect(labelSchema.safeParse({ name, color }).success).toBe(true);
  });

  it.each([undefined, null, 5, '', '   '])('refuses the name %j', (name) => {
    expect(firstError({ name, color: '#3A9A55' })).toBe('LABEL_NAME_REQUIRED');
  });

  it('refuses a name of more than 30 characters', () => {
    expect(firstError({ name: 'x'.repeat(31), color: '#3A9A55' })).toBe(
      'LABEL_NAME_MAX_LENGTH'
    );
  });

  it.each([
    undefined,
    null,
    5,
    'green',
    '#3a9a55',
    '#FFF',
    '#3A9A5G',
    '#3A9A5500',
    '#3A9A55\n',
    'url(x)',
  ])('refuses the color %j', (color) => {
    expect(firstError({ name: 'Home', color })).toBe('LABEL_COLOR_INVALID');
  });
});

describe('labelNameKey', () => {
  it.each([
    ['Home', ' HOME '],
    ['İş', 'iş'],
    ['İş', 'IŞ'],
    ['Qızıl', 'QIZIL'],
    ['Ünvan', 'U\u0308nvan'],
  ])('is the same for %j and %j', (a, b) => {
    expect(labelNameKey(a)).toBe(labelNameKey(b));
  });

  it('differs for other names', () => {
    expect(labelNameKey('Home')).not.toBe(labelNameKey('Home 2'));
  });
});

describe('labels of an installment', () => {
  const body = {
    title: 'Phone',
    amount: 10,
    monthCount: 1,
    startDate: '2026-01-01',
    monthlyPayments: [{ date: '2026-01-01', amount: 10 }],
  };
  const id = 'a'.repeat(24);

  it('can be left out, empty or a list of ids, and are kept', () => {
    expect(installmentSchema.parse(body)).not.toHaveProperty('labels');
    expect(installmentSchema.parse({ ...body, labels: [] }).labels).toEqual([]);
    expect(installmentSchema.parse({ ...body, labels: [id] }).labels).toEqual([
      id,
    ]);
  });

  it.each([null, 'x', id, {}, ['x'], [id, null]])('refuse %j', (labels) => {
    const { error } = installmentSchema.safeParse({ ...body, labels });
    expect(error?.issues[0].message).toBe('LABELS_INVALID');
  });
});
