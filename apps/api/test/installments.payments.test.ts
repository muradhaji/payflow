import { Types } from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  api,
  createUser,
  deleteUser,
  installmentPayload,
  TestUser,
} from './helpers';

// PATCH /api/installments/payments (spec 005, US-PAY-01, US-PAY-02): sets
// the paid state of the named payments, so the same request twice gives the
// same result. The server sets the paid date. All or nothing: if any named
// payment is missing, nothing changes.
let owner: TestUser;
let other: TestUser;

type Ref = { installmentId: string; paymentId: string };

const setPaid = (user: TestUser, body?: unknown) =>
  api()
    .patch('/api/installments/payments')
    .set('Authorization', `Bearer ${user.token}`)
    .send(body as object);

async function createInstallment(user: TestUser, title = 'Test phone') {
  const res = await api()
    .post('/api/installments')
    .set('Authorization', `Bearer ${user.token}`)
    .send(installmentPayload(title));
  return res.body;
}

const getInstallment = async (user: TestUser, id: string) =>
  (
    await api()
      .get(`/api/installments/${id}`)
      .set('Authorization', `Bearer ${user.token}`)
  ).body;

const ref = (installment: { _id: string }, paymentId: string): Ref => ({
  installmentId: installment._id,
  paymentId,
});

beforeAll(async () => {
  owner = await createUser();
  other = await createUser();
});

afterAll(async () => {
  await deleteUser(owner);
  await deleteUser(other);
});

describe('PATCH /api/installments/payments', () => {
  it('marks the named payments paid and answers 200 with the installment', async () => {
    const installment = await createInstallment(owner);
    const [first, second, third] = installment.monthlyPayments;
    const before = Date.now();

    const res = await setPaid(owner, {
      paid: true,
      payments: [ref(installment, first._id), ref(installment, second._id)],
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    const [paidFirst, paidSecond, unchanged] = res.body[0].monthlyPayments;
    for (const paid of [paidFirst, paidSecond]) {
      expect(paid.paid).toBe(true);
      expect(Date.parse(paid.paidDate)).toBeGreaterThanOrEqual(before - 1000);
    }
    expect(unchanged).toEqual(third);
    expect(await getInstallment(owner, installment._id)).toEqual(res.body[0]);
  });

  it('gives the same result when the same request is sent twice, and keeps the first paid date', async () => {
    const installment = await createInstallment(owner);
    const body = {
      paid: true,
      payments: [ref(installment, installment.monthlyPayments[0]._id)],
    };

    const first = await setPaid(owner, body);
    const second = await setPaid(owner, body);

    expect(second.status).toBe(200);
    const payment = second.body[0].monthlyPayments[0];
    expect(payment.paid).toBe(true);
    expect(payment.paidDate).toBe(first.body[0].monthlyPayments[0].paidDate);
  });

  it('marks paid payments unpaid and clears the paid date, also when sent twice', async () => {
    const installment = await createInstallment(owner);
    const payments = [ref(installment, installment.monthlyPayments[0]._id)];
    await setPaid(owner, { paid: true, payments });

    await setPaid(owner, { paid: false, payments });
    const res = await setPaid(owner, { paid: false, payments });

    expect(res.status).toBe(200);
    expect(res.body[0].monthlyPayments[0]).toEqual(
      installment.monthlyPayments[0]
    );
  });

  it('changes several installments in one request', async () => {
    const a = await createInstallment(owner, 'First one');
    const b = await createInstallment(owner, 'Second one');

    const res = await setPaid(owner, {
      paid: true,
      payments: [
        ref(a, a.monthlyPayments[0]._id),
        ref(b, b.monthlyPayments[0]._id),
      ],
    });

    expect(res.status).toBe(200);
    expect(res.body.map((i: { _id: string }) => i._id)).toEqual([a._id, b._id]);
    expect(res.body[0].monthlyPayments[0].paid).toBe(true);
    expect(res.body[1].monthlyPayments[0].paid).toBe(true);
  });

  it('accepts a payment named twice in one request', async () => {
    const installment = await createInstallment(owner);
    const item = ref(installment, installment.monthlyPayments[0]._id);

    const res = await setPaid(owner, { paid: true, payments: [item, item] });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].monthlyPayments[0].paid).toBe(true);
  });

  it('ignores a paid date and other fields sent by the client', async () => {
    const installment = await createInstallment(owner);
    const before = Date.now();

    const res = await setPaid(owner, {
      paid: true,
      paidDate: '2020-01-01',
      payments: [
        {
          ...ref(installment, installment.monthlyPayments[0]._id),
          paidDate: '2020-01-01',
          paymentAmount: 100,
        },
      ],
    });

    expect(res.status).toBe(200);
    const { paidDate } = res.body[0].monthlyPayments[0];
    expect(Date.parse(paidDate)).toBeGreaterThanOrEqual(before - 1000);
  });

  it('answers 404 PAYMENT_NOT_FOUND for an unknown payment and changes nothing', async () => {
    const installment = await createInstallment(owner);

    const res = await setPaid(owner, {
      paid: true,
      payments: [
        ref(installment, installment.monthlyPayments[0]._id),
        ref(installment, new Types.ObjectId().toString()),
      ],
    });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ message: 'PAYMENT_NOT_FOUND' });
    expect(await getInstallment(owner, installment._id)).toEqual(installment);
  });

  it("answers 404 PAYMENT_NOT_FOUND for an unknown or another user's installment and changes nothing", async () => {
    const mine = await createInstallment(owner);
    const others = await createInstallment(other);
    const paymentId = others.monthlyPayments[0]._id;

    for (const installmentId of [new Types.ObjectId().toString(), others._id]) {
      const res = await setPaid(owner, {
        paid: true,
        payments: [
          ref(mine, mine.monthlyPayments[0]._id),
          { installmentId, paymentId },
        ],
      });
      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'PAYMENT_NOT_FOUND' });
    }
    expect(await getInstallment(owner, mine._id)).toEqual(mine);
    expect(await getInstallment(other, others._id)).toEqual(others);
  });

  // Spec 007: in each installment the paid payments are always its earliest
  // months. Paying goes forward from the oldest unpaid month, cancelling goes
  // back from the latest paid one; anything else changes nothing.
  describe('in order', () => {
    const pay = (
      installment: { _id: string; monthlyPayments: { _id: string }[] },
      months: number[],
      paid = true
    ) =>
      setPaid(owner, {
        paid,
        payments: months.map((i) =>
          ref(installment, installment.monthlyPayments[i]._id)
        ),
      });

    it('pays the next unpaid month after the paid ones', async () => {
      const installment = await createInstallment(owner);
      await pay(installment, [0]);

      const res = await pay(installment, [1]);

      expect(res.status).toBe(200);
      expect(
        res.body[0].monthlyPayments.map((p: { paid: boolean }) => p.paid)
      ).toEqual([true, true, false]);
    });

    it('cancels the latest paid month', async () => {
      const installment = await createInstallment(owner);
      await pay(installment, [0, 1]);

      const res = await pay(installment, [1], false);

      expect(res.status).toBe(200);
      expect(
        res.body[0].monthlyPayments.map((p: { paid: boolean }) => p.paid)
      ).toEqual([true, false, false]);
    });

    it.each([
      ['paying a later month while an earlier one is unpaid', [], [2], true],
      ['paying two months with a gap between them', [], [0, 2], true],
      [
        'cancelling an earlier month while a later one stays paid',
        [0, 1],
        [0],
        false,
      ],
    ])(
      'answers 400 PAYMENTS_NOT_IN_ORDER for %s, and changes nothing',
      async (_case, alreadyPaid, months, paid) => {
        const installment = await createInstallment(owner);
        if ((alreadyPaid as number[]).length)
          await pay(installment, alreadyPaid as number[]);
        const before = await getInstallment(owner, installment._id);

        const res = await pay(installment, months as number[], paid as boolean);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ message: 'PAYMENTS_NOT_IN_ORDER' });
        expect(await getInstallment(owner, installment._id)).toEqual(before);
      }
    );

    it('changes nothing in any installment when one of them would be out of order', async () => {
      const a = await createInstallment(owner, 'First one');
      const b = await createInstallment(owner, 'Second one');

      const res = await setPaid(owner, {
        paid: true,
        payments: [
          ref(a, a.monthlyPayments[0]._id),
          ref(b, b.monthlyPayments[2]._id),
        ],
      });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'PAYMENTS_NOT_IN_ORDER' });
      expect(await getInstallment(owner, a._id)).toEqual(a);
      expect(await getInstallment(owner, b._id)).toEqual(b);
    });
  });

  const id = new Types.ObjectId().toString();
  const item = { installmentId: id, paymentId: id };

  it.each([
    ['no body', undefined, 'PAID_REQUIRED'],
    ['no paid', { payments: [item] }, 'PAID_REQUIRED'],
    ['paid as text', { paid: 'true', payments: [item] }, 'PAID_BOOLEAN'],
    ['no payments', { paid: true }, 'UPDATE_PAYMENTS_ARRAY'],
    ['an empty list', { paid: true, payments: [] }, 'UPDATE_PAYMENTS_ARRAY'],
    [
      'an object instead of a list',
      { paid: true, payments: item },
      'UPDATE_PAYMENTS_ARRAY',
    ],
  ])('answers 400 for %s', async (_case, body, message) => {
    const res = await setPaid(owner, body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message });
  });

  it.each([
    ['null', null],
    ['a number', 5],
    ['a missing payment id', { installmentId: id }],
    ['an invalid id', { installmentId: 'abc', paymentId: id }],
  ])(
    'answers 400 PAYMENT_ITEM_INVALID with the index for an item that is %s',
    async (_case, bad) => {
      const res = await setPaid(owner, { paid: true, payments: [item, bad] });
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'PAYMENT_ITEM_INVALID', index: 1 });
    }
  );

  it('has replaced POST /api/installments/toggle, which answers 404', async () => {
    const installment = await createInstallment(owner);

    const res = await api()
      .post('/api/installments/toggle')
      .set('Authorization', `Bearer ${owner.token}`)
      .send([ref(installment, installment.monthlyPayments[0]._id)]);

    expect(res.status).toBe(404);
    expect(await getInstallment(owner, installment._id)).toEqual(installment);
  });

  it('answers 401 TOKEN_NOT_PROVIDED without a token', async () => {
    const res = await api()
      .patch('/api/installments/payments')
      .send({ paid: true, payments: [item] });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'TOKEN_NOT_PROVIDED' });
  });
});
