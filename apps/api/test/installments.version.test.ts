import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Installment } from '../src/models/installment.model';
import { errorHandler } from '../src/middleware/error.middleware';
import {
  api,
  createUser,
  deleteUser,
  installmentPayload,
  TestUser,
} from './helpers';

// Spec 005: no lost updates. Every save increases the installment's version
// (__v). An update may send the version it last saw; if the installment
// changed in between, the API answers 409 INSTALLMENT_CHANGED and changes
// nothing. A save that loses a race answers 409 too.
let owner: TestUser;

const auth = () => `Bearer ${owner.token}`;
const create = async () =>
  (
    await api()
      .post('/api/installments')
      .set('Authorization', auth())
      .send(installmentPayload())
  ).body;
const get = async (id: string) =>
  (await api().get(`/api/installments/${id}`).set('Authorization', auth()))
    .body;
const update = (id: string, body: object) =>
  api().put(`/api/installments/${id}`).set('Authorization', auth()).send(body);
const payFirst = (installment: {
  _id: string;
  monthlyPayments: { _id: string }[];
}) =>
  api()
    .patch('/api/installments/payments')
    .set('Authorization', auth())
    .send({
      paid: true,
      payments: [
        {
          installmentId: installment._id,
          paymentId: installment.monthlyPayments[0]._id,
        },
      ],
    });

const edited = { ...installmentPayload(), title: 'Phone edited' };

beforeAll(async () => {
  owner = await createUser();
});

afterAll(async () => {
  await deleteUser(owner);
});

describe('installment version', () => {
  it('increases the version on every update and payment change', async () => {
    const installment = await create();

    const updated = (
      await update(installment._id, { ...edited, version: installment.__v })
    ).body;
    const paid = (await payFirst(updated)).body[0];

    expect(updated.__v).toBeGreaterThan(installment.__v);
    expect(paid.__v).toBeGreaterThan(updated.__v);
  });

  it('accepts an update with the current version', async () => {
    const installment = await create();

    const res = await update(installment._id, {
      ...edited,
      version: installment.__v,
    });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Phone edited');
  });

  it('answers 409 INSTALLMENT_CHANGED for an update with an old version, and changes nothing', async () => {
    const installment = await create();
    const paid = (await payFirst(installment)).body[0];

    const res = await update(installment._id, {
      ...edited,
      version: installment.__v,
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ message: 'INSTALLMENT_CHANGED' });
    expect(await get(installment._id)).toEqual(paid);
  });

  it('answers 409 INSTALLMENT_CHANGED for a version that is not a number', async () => {
    const installment = await create();

    const res = await update(installment._id, { ...edited, version: 'abc' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ message: 'INSTALLMENT_CHANGED' });
  });

  // Required since 005/T9: a client that does not send the version (e.g. a
  // browser tab with an older app) is told to reload, like a stale one.
  it('answers 409 INSTALLMENT_CHANGED for an update without a version, and changes nothing', async () => {
    const installment = await create();
    const res = await update(installment._id, edited);
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ message: 'INSTALLMENT_CHANGED' });
    expect(await get(installment._id)).toEqual(installment);
  });

  it('rejects the second of two saves made from the same loaded installment', async () => {
    const installment = await create();
    const first = await Installment.findById(installment._id);
    const second = await Installment.findById(installment._id);

    first!.title = 'First save';
    await first!.save();
    second!.title = 'Second save';

    await expect(second!.save()).rejects.toThrow(/version/i);
  });

  it('answers 409 INSTALLMENT_CHANGED when a save loses a race', async () => {
    const installment = await create();
    const first = await Installment.findById(installment._id);
    const second = await Installment.findById(installment._id);
    first!.title = 'First save';
    await first!.save();
    second!.title = 'Second save';
    const lostRace = await second!.save().catch((err: unknown) => err);

    const res = { headersSent: false, status: vi.fn(), json: vi.fn() };
    res.status.mockReturnValue(res);
    errorHandler(lostRace, {} as never, res as never, vi.fn());

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ message: 'INSTALLMENT_CHANGED' });
  });
});
