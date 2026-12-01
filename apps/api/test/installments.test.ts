import { Types } from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  api,
  createUser,
  deleteUser,
  installmentPayload,
  TestUser,
} from './helpers';

// Create, list, get, update and delete installments.
let owner: TestUser;
let other: TestUser;

const auth = (user: TestUser) => `Bearer ${user.token}`;
const create = (user: TestUser, body: object = installmentPayload()) =>
  api().post('/api/installments').set('Authorization', auth(user)).send(body);
const get = (user: TestUser, id: string) =>
  api().get(`/api/installments/${id}`).set('Authorization', auth(user));
const update = (user: TestUser, id: string, body: object) =>
  api()
    .put(`/api/installments/${id}`)
    .set('Authorization', auth(user))
    .send(body);
const remove = (user: TestUser, id: string) =>
  api().delete(`/api/installments/${id}`).set('Authorization', auth(user));

// The exact shape of an installment in every response.
const installmentShape = (user: TestUser, body = installmentPayload()) => ({
  _id: expect.any(String),
  user: user._id,
  title: body.title,
  amount: body.amount,
  monthCount: body.monthCount,
  // Calendar dates come back as YYYY-MM-DD, as they were sent (spec 006).
  startDate: body.startDate,
  monthlyPayments: body.monthlyPayments.map((payment) => ({
    _id: expect.any(String),
    date: payment.date,
    amount: payment.amount,
    paid: false,
    paidDate: null,
  })),
  createdAt: expect.any(String),
  updatedAt: expect.any(String),
  __v: expect.any(Number),
});

beforeAll(async () => {
  owner = await createUser();
  other = await createUser();
});

// Deleting the users also deletes their installments.
afterAll(async () => {
  await deleteUser(owner);
  await deleteUser(other);
});

describe('POST /api/installments', () => {
  // Spec 006: totals are added up in whole minor units, so cents that do not add
  // up exactly as floating-point numbers still match.
  it('accepts payments whose cents add up exactly to the amount', async () => {
    const res = await create(owner, {
      ...installmentPayload(),
      amount: 100,
      monthCount: 3,
      monthlyPayments: [
        { date: '2026-01-15', amount: 33.33 },
        { date: '2026-02-15', amount: 33.33 },
        { date: '2026-03-15', amount: 33.34 },
      ],
    });
    expect(res.status).toBe(201);
  });

  it('accepts an amount with 2 decimals', async () => {
    const res = await create(owner, {
      ...installmentPayload(),
      amount: 0.3,
      monthCount: 2,
      monthlyPayments: [
        { date: '2026-01-15', amount: 0.1 },
        { date: '2026-02-15', amount: 0.2 },
      ],
    });
    expect(res.status).toBe(201);
  });

  // Spec 006: the title is saved without the spaces around it.
  it('saves the title trimmed', async () => {
    const res = await create(owner, {
      ...installmentPayload(),
      title: '  Phone  ',
    });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Phone');
  });

  it('accepts the 29th of February in a leap year', async () => {
    const res = await create(owner, {
      ...installmentPayload(),
      startDate: '2028-02-29',
    });
    expect(res.status).toBe(201);
  });

  it('answers 201 with the new installment', async () => {
    const res = await create(owner);
    expect(res.status).toBe(201);
    expect(res.body).toEqual(installmentShape(owner));
  });

  // Spec 005: the server owns the paid state, so a new installment always
  // starts with every payment unpaid, whatever the request says.
  it('ignores paid, paidDate and _id sent with the payments: every payment starts unpaid', async () => {
    const body = installmentPayload();
    const sentIds = body.monthlyPayments.map(() =>
      new Types.ObjectId().toString()
    );
    const res = await create(owner, {
      ...body,
      monthlyPayments: body.monthlyPayments.map((payment, i) => ({
        ...payment,
        _id: sentIds[i],
        paid: true,
        paidDate: '2020-01-01',
      })),
    });
    expect(res.status).toBe(201);
    expect(res.body).toEqual(installmentShape(owner));
    for (const payment of res.body.monthlyPayments) {
      expect(sentIds).not.toContain(payment._id);
    }
  });

  const valid = installmentPayload();
  const payments = valid.monthlyPayments;
  const withPayment = (index: number, change: object) => ({
    ...valid,
    monthlyPayments: payments.map((payment, i) =>
      i === index ? { ...payment, ...change } : payment
    ),
  });

  it.each([
    ['no title', { ...valid, title: undefined }, 'TITLE_REQUIRED'],
    ['a title that is a number', { ...valid, title: 123 }, 'TITLE_STRING'],
    [
      'a title shorter than 3 after trimming',
      { ...valid, title: '  ab  ' },
      'TITLE_MIN_LENGTH',
    ],
    [
      'a title longer than 50',
      { ...valid, title: 'a'.repeat(51) },
      'TITLE_MAX_LENGTH',
    ],
    ['no amount', { ...valid, amount: undefined }, 'AMOUNT_REQUIRED'],
    ['an amount as text', { ...valid, amount: '300' }, 'AMOUNT_NUMBER'],
    ['a negative amount', { ...valid, amount: -300 }, 'AMOUNT_POSITIVE'],
    // Spec 006: money has at most 2 decimals.
    [
      'an amount with 3 decimals',
      { ...valid, amount: 300.001 },
      'AMOUNT_DECIMALS',
    ],
    ['an amount of 0', { ...valid, amount: 0 }, 'AMOUNT_POSITIVE'],
    [
      'no month count',
      { ...valid, monthCount: undefined },
      'MONTH_COUNT_REQUIRED',
    ],
    [
      'a month count as text',
      { ...valid, monthCount: 'three' },
      'MONTH_COUNT_NUMBER',
    ],
    ['a negative month count', { ...valid, monthCount: -1 }, 'MONTH_COUNT_MIN'],
    ['a month count of 0', { ...valid, monthCount: 0 }, 'MONTH_COUNT_MIN'],
    [
      'no start date',
      { ...valid, startDate: undefined },
      'START_DATE_REQUIRED',
    ],
    [
      'a start date as a number',
      { ...valid, startDate: 20260115 },
      'START_DATE_STRING',
    ],
    [
      'a start date in another format',
      { ...valid, startDate: '15.01.2026' },
      'START_DATE_INVALID',
    ],
    [
      'a start date that does not exist',
      { ...valid, startDate: '2026-13-45' },
      'START_DATE_INVALID',
    ],
    // Spec 006: only real calendar days (JavaScript's Date.parse rolls
    // these over into the next month).
    [
      'the 30th of February',
      { ...valid, startDate: '2026-02-30' },
      'START_DATE_INVALID',
    ],
    [
      'the 29th of February in a common year',
      { ...valid, startDate: '2026-02-29' },
      'START_DATE_INVALID',
    ],
    [
      'a fractional month count',
      { ...valid, monthCount: 1.5 },
      'MONTH_COUNT_INTEGER',
    ],
    [
      'no monthly payments',
      { ...valid, monthlyPayments: undefined },
      'MONTHLY_PAYMENTS_REQUIRED',
    ],
    [
      'monthly payments as an object',
      { ...valid, monthlyPayments: {} },
      'MONTHLY_PAYMENTS_ARRAY',
    ],
    [
      'fewer payments than months',
      { ...valid, monthlyPayments: payments.slice(1) },
      'MONTHLY_PAYMENTS_COUNT_MISMATCH',
    ],
    [
      'payments that do not add up to the amount',
      withPayment(2, { amount: 99 }),
      'MONTHLY_PAYMENTS_TOTAL_MISMATCH',
    ],
  ])('answers 400 for %s', async (_case, body, message) => {
    const res = await create(owner, body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message });
  });

  it.each([
    [
      'no date',
      withPayment(1, { date: undefined }),
      'MONTHLY_PAYMENT_DATE_REQUIRED',
    ],
    [
      'a date as a number',
      withPayment(1, { date: 20260215 }),
      'MONTHLY_PAYMENT_DATE_STRING',
    ],
    [
      'a date in another format',
      withPayment(1, { date: '15/02/2026' }),
      'MONTHLY_PAYMENT_DATE_INVALID',
    ],
    [
      'the 31st of April',
      withPayment(1, { date: '2026-04-31' }),
      'MONTHLY_PAYMENT_DATE_INVALID',
    ],
    [
      'no amount',
      withPayment(1, { amount: undefined }),
      'MONTHLY_PAYMENT_AMOUNT_REQUIRED',
    ],
    [
      'an amount as text',
      withPayment(1, { amount: '100' }),
      'MONTHLY_PAYMENT_AMOUNT_NUMBER',
    ],
    [
      'a negative amount',
      withPayment(1, { amount: -100 }),
      'MONTHLY_PAYMENT_AMOUNT_POSITIVE',
    ],
    [
      'an amount with 3 decimals',
      withPayment(1, { amount: 100.005 }),
      'MONTHLY_PAYMENT_AMOUNT_DECIMALS',
    ],
    [
      'an amount of 0',
      withPayment(1, { amount: 0 }),
      'MONTHLY_PAYMENT_AMOUNT_POSITIVE',
    ],
  ])(
    'answers 400 with the index for a payment with %s',
    async (_case, body, message) => {
      const res = await create(owner, body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message, index: 1 });
    }
  );

  // Was a known bug until spec 004: a null payment answered 500 UNKNOWN.
  it.each([
    ['null', null],
    ['a number', 5],
    ['a list', []],
  ])(
    'answers 400 MONTHLY_PAYMENT_INVALID with the index for a payment that is %s',
    async (_case, payment) => {
      const res = await create(owner, {
        ...valid,
        monthlyPayments: [payments[0], payment, ...payments.slice(2)],
      });
      expect(res.status).toBe(400);
      expect(res.body).toEqual({
        message: 'MONTHLY_PAYMENT_INVALID',
        index: 1,
      });
    }
  );
});

describe('GET /api/installments', () => {
  it("answers 200 with only the user's own installments, newest first", async () => {
    const user = await createUser();
    try {
      const first = await create(user, installmentPayload('First one'));
      const second = await create(user, installmentPayload('Second one'));
      await create(other, installmentPayload('Not yours'));

      const res = await api()
        .get('/api/installments')
        .set('Authorization', auth(user));

      expect(res.status).toBe(200);
      expect(res.body.map((i: { _id: string }) => i._id)).toEqual([
        second.body._id,
        first.body._id,
      ]);
      expect(res.body[0]).toEqual(
        installmentShape(user, installmentPayload('Second one'))
      );
    } finally {
      await deleteUser(user);
    }
  });
});

describe('GET /api/installments/:id', () => {
  it('answers 200 with the installment', async () => {
    const created = await create(owner);
    const res = await get(owner, created.body._id);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(created.body);
  });
});

describe('PUT /api/installments/:id', () => {
  it('answers 200 with the installment, replaced by the new values', async () => {
    const created = await create(owner);
    const changed = {
      title: 'Laptop',
      amount: 1000,
      monthCount: 2,
      startDate: '2026-05-01',
      monthlyPayments: [
        { date: '2026-05-01', amount: 500 },
        { date: '2026-06-01', amount: 500 },
      ],
    };

    const res = await update(owner, created.body._id, {
      ...changed,
      version: created.body.__v,
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      ...installmentShape(owner, changed),
      _id: created.body._id,
      createdAt: created.body.createdAt,
    });
    expect((await get(owner, created.body._id)).body).toEqual(res.body);
  });

  it('answers 400 with the same checks as create, and changes nothing', async () => {
    const created = await create(owner);
    const res = await update(owner, created.body._id, {
      ...installmentPayload(),
      title: undefined,
    });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: 'TITLE_REQUIRED' });
    expect((await get(owner, created.body._id)).body).toEqual(created.body);
  });
});

// Spec 005: the server owns the paid state. On update, paid payments must
// come back unchanged (same _id, date and amount), none may be left out, and
// no payment can become paid; their paid state and paid date stay as stored.
describe('PUT /api/installments/:id with paid payments', () => {
  type Payment = {
    _id: string;
    date: string;
    amount: number;
    paid: boolean;
    paidDate: string | null;
  };

  // An installment of 3 x 100 whose first payment is paid.
  async function withFirstPaid() {
    const created = (await create(owner)).body;
    const paidRes = await api()
      .patch('/api/installments/payments')
      .set('Authorization', auth(owner))
      .send({
        paid: true,
        payments: [
          {
            installmentId: created._id,
            paymentId: created.monthlyPayments[0]._id,
          },
        ],
      });
    return paidRes.body[0];
  }

  // What the edit form sends: the paid payment as loaded (date as
  // YYYY-MM-DD), then the rebuilt unpaid payments.
  const asSent = (payment: Payment) => ({
    ...payment,
    date: payment.date.slice(0, 10),
  });
  const editBody = (installment: {
    monthlyPayments: Payment[];
    __v: number;
  }) => ({
    version: installment.__v,
    title: 'Phone edited',
    amount: 400,
    monthCount: 3,
    startDate: '2026-01-15',
    monthlyPayments: [
      asSent(installment.monthlyPayments[0]),
      { date: '2026-02-15', amount: 150, paid: false },
      { date: '2026-03-15', amount: 150, paid: false },
    ],
  });

  it('keeps the paid payment as stored and replaces the unpaid ones', async () => {
    const installment = await withFirstPaid();
    const paid = installment.monthlyPayments[0];

    const res = await update(owner, installment._id, editBody(installment));

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Phone edited');
    expect(res.body.monthlyPayments[0]).toEqual(paid);
    expect(
      res.body.monthlyPayments
        .slice(1)
        .map((p: Payment) => [p.amount, p.paid, p.paidDate])
    ).toEqual([
      [150, false, null],
      [150, false, null],
    ]);
  });

  it('ignores a paid date sent for a paid payment', async () => {
    const installment = await withFirstPaid();
    const body = editBody(installment);
    body.monthlyPayments[0] = {
      ...body.monthlyPayments[0],
      paidDate: '2020-01-01T00:00:00.000Z',
    };

    const res = await update(owner, installment._id, body);

    expect(res.status).toBe(200);
    expect(res.body.monthlyPayments[0]).toEqual(installment.monthlyPayments[0]);
  });

  it('saves the title trimmed', async () => {
    const installment = (await create(owner)).body;
    const res = await update(owner, installment._id, {
      ...installmentPayload(),
      version: installment.__v,
      title: '  Laptop  ',
    });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Laptop');
  });

  it('keeps the id of an unpaid payment that is sent back', async () => {
    const installment = (await create(owner)).body;
    const body = {
      ...installmentPayload(),
      version: installment.__v,
      monthlyPayments: installment.monthlyPayments.map(asSent),
    };

    const res = await update(owner, installment._id, body);

    expect(res.status).toBe(200);
    expect(res.body.monthlyPayments.map((p: Payment) => p._id)).toEqual(
      installment.monthlyPayments.map((p: Payment) => p._id)
    );
  });

  it.each([
    [
      'a paid payment with another amount',
      (body: ReturnType<typeof editBody>) => {
        body.amount = 350;
        body.monthlyPayments[0] = { ...body.monthlyPayments[0], amount: 50 };
      },
    ],
    [
      'a paid payment with another date',
      (body: ReturnType<typeof editBody>) => {
        body.monthlyPayments[0] = {
          ...body.monthlyPayments[0],
          date: '2026-01-20',
        };
      },
    ],
    [
      'a paid payment marked unpaid',
      (body: ReturnType<typeof editBody>) => {
        body.monthlyPayments[0] = { ...body.monthlyPayments[0], paid: false };
      },
    ],
    [
      'a paid payment left out',
      (body: ReturnType<typeof editBody>) => {
        body.monthCount = 2;
        body.amount = 300;
        body.monthlyPayments = body.monthlyPayments.slice(1);
      },
    ],
    [
      'a new payment marked paid',
      (body: ReturnType<typeof editBody>) => {
        body.monthlyPayments[1] = { ...body.monthlyPayments[1], paid: true };
      },
    ],
  ])(
    'answers 400 PAID_PAYMENT_LOCKED for %s, and changes nothing',
    async (_case, change) => {
      const installment = await withFirstPaid();
      const body = editBody(installment);
      change(body);

      const res = await update(owner, installment._id, body);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'PAID_PAYMENT_LOCKED' });
      expect((await get(owner, installment._id)).body).toEqual(installment);
    }
  );
});

describe('DELETE /api/installments/:id', () => {
  it('answers 200 INSTALLMENT_DELETED, and the installment is gone', async () => {
    const created = await create(owner);
    const res = await remove(owner, created.body._id);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'INSTALLMENT_DELETED' });
    expect((await get(owner, created.body._id)).status).toBe(404);
  });
});

// The same 404 for an invalid id, an unknown id and another user's
// installment, so the API does not reveal which installments exist.
describe.each([
  ['GET', (user: TestUser, id: string) => get(user, id)],
  [
    'PUT',
    (user: TestUser, id: string) => update(user, id, installmentPayload()),
  ],
  ['DELETE', (user: TestUser, id: string) => remove(user, id)],
])('%s /api/installments/:id that the user cannot see', (_method, call) => {
  it.each([
    ['an invalid id', () => 'abc'],
    ['an unknown id', () => new Types.ObjectId().toString()],
  ])('answers 404 INSTALLMENT_NOT_FOUND for %s', async (_case, id) => {
    const res = await call(owner, id());
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: 'INSTALLMENT_NOT_FOUND' });
  });

  it("answers 404 INSTALLMENT_NOT_FOUND for another user's installment, and changes nothing", async () => {
    const created = await create(other);
    const res = await call(owner, created.body._id);
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: 'INSTALLMENT_NOT_FOUND' });
    expect((await get(other, created.body._id)).body).toEqual(created.body);
  });
});
