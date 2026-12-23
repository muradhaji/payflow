import { Types } from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Label } from '../src/models/label.model';
import { api, createUser, deleteUser, TestUser } from './helpers';

// Spec 021: create, list, change and delete labels.
let owner: TestUser;
let other: TestUser;

const GREEN = '#3A9A55';
const CUSTOM = '#0E8FA8';

const list = async (user: TestUser) =>
  (await api().get('/api/labels').set('Cookie', user.cookie)).body;
const create = (user: TestUser, body: object) =>
  api().post('/api/labels').set('Cookie', user.cookie).send(body);
const update = (user: TestUser, id: string, body: object) =>
  api().put(`/api/labels/${id}`).set('Cookie', user.cookie).send(body);
const remove = (user: TestUser, id: string) =>
  api().delete(`/api/labels/${id}`).set('Cookie', user.cookie);

beforeAll(async () => {
  owner = await createUser();
  other = await createUser();
  // The unique index has to exist before the tests about equal names.
  await Label.init();
});

afterAll(async () => {
  await deleteUser(owner);
  await deleteUser(other);
});

beforeEach(async () => {
  await Label.deleteMany({ user: { $in: [owner._id, other._id] } });
});

describe('labels', () => {
  it.each([
    ['get', '/api/labels'],
    ['post', '/api/labels'],
    ['put', `/api/labels/${new Types.ObjectId()}`],
    ['delete', `/api/labels/${new Types.ObjectId()}`],
  ] as const)('%s %s answers 401 without a login', async (method, path) => {
    const res = await api()[method](path);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'TOKEN_NOT_PROVIDED' });
  });

  it('creates a label with a trimmed name, and answers only its id, name and color', async () => {
    const res = await create(owner, { name: '  Home ', color: CUSTOM });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      _id: expect.any(String),
      name: 'Home',
      color: CUSTOM,
    });
    expect(await list(owner)).toEqual([res.body]);
  });

  it('lists only the labels of the account, oldest first', async () => {
    expect(await list(owner)).toEqual([]);
    await create(owner, { name: 'Work', color: GREEN });
    await create(owner, { name: 'Car', color: GREEN });
    await create(other, { name: 'Secret', color: GREEN });
    const names = (await list(owner)).map((l: { name: string }) => l.name);
    expect(names).toEqual(['Work', 'Car']);
  });

  it.each([
    ['no name', { color: GREEN }, 'LABEL_NAME_REQUIRED'],
    ['a blank name', { name: '  ', color: GREEN }, 'LABEL_NAME_REQUIRED'],
    [
      'a name that is not text',
      { name: { $ne: 1 }, color: GREEN },
      'LABEL_NAME_REQUIRED',
    ],
    [
      'a long name',
      { name: 'x'.repeat(31), color: GREEN },
      'LABEL_NAME_MAX_LENGTH',
    ],
    ['no color', { name: 'Home' }, 'LABEL_COLOR_INVALID'],
    ['a color name', { name: 'Home', color: 'green' }, 'LABEL_COLOR_INVALID'],
  ])('refuses %s on create and update', async (_case, body, message) => {
    const { body: label } = await create(owner, { name: 'Old', color: GREEN });
    for (const res of [
      await create(owner, body),
      await update(owner, label._id, body),
    ]) {
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message });
    }
    expect(await list(owner)).toEqual([label]);
  });

  it('changes name and color', async () => {
    const { body: label } = await create(owner, { name: 'Home', color: GREEN });
    const res = await update(owner, label._id, {
      name: ' Flat ',
      color: CUSTOM,
    });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ _id: label._id, name: 'Flat', color: CUSTOM });
    expect(await list(owner)).toEqual([res.body]);
    // The old name is free again.
    expect((await create(owner, { name: 'Home', color: GREEN })).status).toBe(
      201
    );
  });

  it('deletes a label', async () => {
    const { body: label } = await create(owner, { name: 'Home', color: GREEN });
    const res = await remove(owner, label._id);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'LABEL_DELETED' });
    expect(await list(owner)).toEqual([]);
    expect((await remove(owner, label._id)).status).toBe(404);
  });
});

describe('equal names', () => {
  it('refuses a name the account has, in any case and with spaces around it', async () => {
    const { body: home } = await create(owner, { name: 'Home', color: GREEN });
    const { body: work } = await create(owner, { name: 'Work', color: GREEN });

    for (const res of [
      await create(owner, { name: ' hOME ', color: CUSTOM }),
      await update(owner, work._id, { name: 'home', color: CUSTOM }),
    ]) {
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'LABEL_EXISTS' });
    }
    expect(await list(owner)).toEqual([home, work]);
  });

  it('refuses the second of two equal names sent together', async () => {
    const answers = await Promise.all([
      create(owner, { name: 'Home', color: GREEN }),
      create(owner, { name: 'HOME', color: GREEN }),
    ]);
    expect(answers.map((res) => res.status).sort()).toEqual([201, 400]);
    expect(await list(owner)).toHaveLength(1);
  });

  it('lets a label keep its name or change its case', async () => {
    const { body: label } = await create(owner, { name: 'Home', color: GREEN });
    for (const name of ['Home', 'HOME']) {
      const res = await update(owner, label._id, { name, color: CUSTOM });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe(name);
    }
  });

  it('lets another account use the same name', async () => {
    await create(owner, { name: 'Home', color: GREEN });
    const res = await create(other, { name: 'Home', color: GREEN });
    expect(res.status).toBe(201);
  });
});

describe('a label that is not there', () => {
  it('answers 404 LABEL_NOT_FOUND for another account, an unknown and an invalid id', async () => {
    const { body: label } = await create(owner, { name: 'Home', color: GREEN });

    for (const [user, id] of [
      [other, label._id],
      [owner, new Types.ObjectId().toString()],
      [owner, 'abc'],
    ] as const) {
      for (const res of [
        await update(user, id, { name: 'Taken', color: CUSTOM }),
        await remove(user, id),
      ]) {
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: 'LABEL_NOT_FOUND' });
      }
    }
    expect(await list(owner)).toEqual([label]);
  });
});
