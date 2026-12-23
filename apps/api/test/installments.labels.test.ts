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

// Spec 021: the labels of an installment.
let owner: TestUser;
let other: TestUser;
let home: string;
let work: string;
let foreign: string;

const createLabel = async (user: TestUser, name: string): Promise<string> =>
  (
    await api()
      .post('/api/labels')
      .set('Cookie', user.cookie)
      .send({ name, color: '#3A9A55' })
  ).body._id;
const deleteLabel = (id: string) =>
  api().delete(`/api/labels/${id}`).set('Cookie', owner.cookie);
const create = (labels?: unknown) =>
  api()
    .post('/api/installments')
    .set('Cookie', owner.cookie)
    .send({ ...installmentPayload(), labels });
const get = async (id: string) =>
  (await api().get(`/api/installments/${id}`).set('Cookie', owner.cookie)).body;

type Loaded = { _id: string; __v: number; monthlyPayments: object[] };
// What the edit form sends: the loaded payments and the version.
const update = (installment: Loaded, changes: object) =>
  api()
    .put(`/api/installments/${installment._id}`)
    .set('Cookie', owner.cookie)
    .send({
      ...installmentPayload(),
      monthlyPayments: installment.monthlyPayments,
      version: installment.__v,
      ...changes,
    });

beforeAll(async () => {
  owner = await createUser();
  other = await createUser();
  home = await createLabel(owner, 'Home');
  work = await createLabel(owner, 'Work');
  foreign = await createLabel(other, 'Foreign');
});

afterAll(async () => {
  await deleteUser(owner);
  await deleteUser(other);
});

describe('labels of an installment', () => {
  it('are stored on create, each once', async () => {
    const res = await create([home, work, home, home.toUpperCase()]);
    expect(res.status).toBe(201);
    expect(res.body.labels).toEqual([home, work]);
    expect((await get(res.body._id)).labels).toEqual([home, work]);
  });

  it('are none when left out on create', async () => {
    expect((await create()).body.labels).toEqual([]);
  });

  it('are replaced on update, and removed by an empty list', async () => {
    const { body: created } = await create([home]);
    const replaced = await update(created, { labels: [work] });
    expect(replaced.status).toBe(200);
    expect(replaced.body.labels).toEqual([work]);

    const removed = await update(replaced.body, { labels: [] });
    expect(removed.status).toBe(200);
    expect(removed.body.labels).toEqual([]);
  });

  it('stay when an update leaves them out', async () => {
    const { body: created } = await create([home]);
    const res = await update(created, { title: 'New title' });
    expect(res.body).toMatchObject({ title: 'New title', labels: [home] });
  });

  it.each([
    ["another account's label", () => [home, foreign]],
    ['an unknown label', () => [new Types.ObjectId().toString()]],
  ])('refuse %s with LABEL_NOT_FOUND', async (_case, labels) => {
    const { body: stored } = await create([home]);
    for (const res of [
      await create(labels()),
      await update(stored, { labels: labels(), title: 'New title' }),
    ]) {
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'LABEL_NOT_FOUND' });
    }
    expect(await get(stored._id)).toEqual(stored);
  });

  it('refuse what is not a list of ids', async () => {
    const notList = await create('x');
    expect(notList.status).toBe(400);
    expect(notList.body).toEqual({ message: 'LABELS_INVALID' });

    const badItem = await create([home, 'x']);
    expect(badItem.status).toBe(400);
    expect(badItem.body).toEqual({ message: 'LABELS_INVALID', index: 1 });
  });

  it('read as none for an installment saved before labels existed', async () => {
    const { body: created } = await create([home]);
    await Installment.collection.updateOne(
      { _id: new Types.ObjectId(created._id as string) },
      { $unset: { labels: 1 } }
    );
    const old = await get(created._id);
    expect(old).toEqual({ ...created, labels: [] });
    // It can be saved as before, and get labels.
    const res = await update(old, { labels: [work] });
    expect(res.status).toBe(200);
    expect(res.body.labels).toEqual([work]);
  });
});

describe('deleting a label', () => {
  it('removes it from the installments and changes nothing else in them', async () => {
    const trip = await createLabel(owner, 'Trip');
    const { body: both } = await create([trip, home]);
    const { body: without } = await create([home]);

    expect((await deleteLabel(trip)).status).toBe(200);

    expect(await get(both._id)).toEqual({
      ...both,
      labels: [home],
      updatedAt: expect.any(String),
      __v: both.__v + 1,
    });
    expect(await get(without._id)).toEqual(without);
  });

  it('makes an edit form opened before reload: 409 INSTALLMENT_CHANGED', async () => {
    const gift = await createLabel(owner, 'Gift');
    const { body: loaded } = await create([gift]);
    await deleteLabel(gift);

    const res = await update(loaded, { labels: [gift] });
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ message: 'INSTALLMENT_CHANGED' });
  });
});
