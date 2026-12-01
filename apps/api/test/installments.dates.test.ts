import { Types } from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Installment } from '../src/models/installment.model';
import {
  api,
  createUser,
  deleteUser,
  installmentPayload,
  TestUser,
} from './helpers';

// Spec 006: calendar dates (startDate and each payment's date) are plain
// YYYY-MM-DD strings in requests, in the database and in responses.
// Installments saved before 006 store them as Date values (midnight UTC);
// the API still reads those until the data is migrated (006/T7–T9).
let owner: TestUser;

const auth = () => `Bearer ${owner.token}`;
const get = async (id: string) =>
  (await api().get(`/api/installments/${id}`).set('Authorization', auth()))
    .body;

// An installment as the API stored it before spec 006: Date values at
// midnight UTC, the first payment paid.
async function insertOldFormat() {
  const { insertedId } = await Installment.collection.insertOne({
    user: new Types.ObjectId(owner._id),
    title: 'Old phone',
    amount: 300,
    monthCount: 3,
    startDate: new Date('2026-01-15T00:00:00.000Z'),
    monthlyPayments: [
      {
        _id: new Types.ObjectId(),
        date: new Date('2026-01-15T00:00:00.000Z'),
        amount: 100,
        paid: true,
        paidDate: new Date('2026-01-20T10:00:00.000Z'),
      },
      {
        _id: new Types.ObjectId(),
        date: new Date('2026-02-15T00:00:00.000Z'),
        amount: 100,
        paid: false,
        paidDate: null,
      },
      {
        _id: new Types.ObjectId(),
        date: new Date('2026-03-15T00:00:00.000Z'),
        amount: 100,
        paid: false,
        paidDate: null,
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    __v: 0,
  });
  return insertedId.toString();
}

beforeAll(async () => {
  owner = await createUser();
});

afterAll(async () => {
  await deleteUser(owner);
});

describe('calendar dates', () => {
  it('stores new dates as YYYY-MM-DD strings', async () => {
    const res = await api()
      .post('/api/installments')
      .set('Authorization', auth())
      .send(installmentPayload());

    const stored = await Installment.collection.findOne({
      _id: new Types.ObjectId(res.body._id as string),
    });
    expect(stored?.startDate).toBe('2026-01-15');
    expect(
      stored?.monthlyPayments.map((p: { date: unknown }) => p.date)
    ).toEqual(['2026-01-15', '2026-02-15', '2026-03-15']);
  });

  it('returns dates stored in the old format as YYYY-MM-DD', async () => {
    const id = await insertOldFormat();

    const installment = await get(id);

    expect(installment.startDate).toBe('2026-01-15');
    expect(
      installment.monthlyPayments.map((p: { date: string }) => p.date)
    ).toEqual(['2026-01-15', '2026-02-15', '2026-03-15']);
    // The paid date is a moment in time and stays one.
    expect(installment.monthlyPayments[0].paidDate).toBe(
      '2026-01-20T10:00:00.000Z'
    );
  });

  it('edits an installment stored in the old format, keeping its paid payment', async () => {
    const id = await insertOldFormat();
    const before = await get(id);

    const res = await api()
      .put(`/api/installments/${id}`)
      .set('Authorization', auth())
      .send({
        version: before.__v,
        title: 'Old phone edited',
        amount: 300,
        monthCount: 3,
        startDate: before.startDate,
        monthlyPayments: before.monthlyPayments,
      });

    expect(res.status).toBe(200);
    expect(res.body.monthlyPayments[0]).toEqual(before.monthlyPayments[0]);
    const stored = await Installment.collection.findOne({
      _id: new Types.ObjectId(id),
    });
    expect(stored?.startDate).toBe('2026-01-15');
  });
});
