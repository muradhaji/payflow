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
// YYYY-MM-DD strings in requests, in the database and in responses. Data
// saved before 006 was migrated with scripts/migrate-006-dates.ts.
let owner: TestUser;

const auth = () => `Bearer ${owner.token}`;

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
});
