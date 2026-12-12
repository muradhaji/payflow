import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { User } from '../src/models/user.model';
import {
  api,
  createUser,
  deleteUser,
  installmentPayload,
  sessionCookie,
  TEST_PASSWORD,
  TestUser,
} from './helpers';

// GET and PATCH /api/auth/me (spec 012): the user and their currency.
describe('/api/auth/me', () => {
  let user: TestUser;

  beforeAll(async () => {
    user = await createUser();
  });

  afterAll(async () => {
    await deleteUser(user);
  });

  const getMe = (cookie = user.cookie) =>
    api().get('/api/auth/me').set('Cookie', cookie);
  const patchMe = (body: object) =>
    api().patch('/api/auth/me').set('Cookie', user.cookie).send(body);
  const me = (currency: string) => ({
    _id: user._id,
    username: user.username,
    currency,
  });

  it('answers the user, with AZN for a new account', async () => {
    const res = await getMe();
    expect(res.status).toBe(200);
    expect(res.body).toEqual(me('AZN'));
  });

  it('reads a user saved before spec 012, without a currency, as AZN', async () => {
    await User.collection.updateOne(
      { username: user.username },
      { $unset: { currency: '' } }
    );
    const res = await getMe();
    expect(res.status).toBe(200);
    expect(res.body).toEqual(me('AZN'));
  });

  it('saves the currency: the answer, a new login and that device show it', async () => {
    const res = await patchMe({ currency: 'USD' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual(me('USD'));

    const login = await api()
      .post('/api/auth/login')
      .send({ username: user.username, password: TEST_PASSWORD });
    expect(login.body).toEqual(me('USD'));
    expect((await getMe(sessionCookie(login))).body).toEqual(me('USD'));
  });

  it('changes nothing else of the user, whatever the body holds', async () => {
    const before = await User.findById(user._id).lean();
    const res = await patchMe({
      currency: 'EUR',
      username: 'someoneelse',
      password: 'Hacked1234',
    });
    expect(res.status).toBe(200);
    expect(res.body).toEqual(me('EUR'));

    const after = await User.findById(user._id).lean();
    expect(after?.username).toBe(before?.username);
    expect(after?.password).toBe(before?.password);
  });

  it('leaves the installments exactly as they were', async () => {
    const created = await api()
      .post('/api/installments')
      .set('Cookie', user.cookie)
      .send(installmentPayload());
    expect(created.status).toBe(201);

    expect((await patchMe({ currency: 'JPY' })).status).toBe(200);

    const read = await api()
      .get(`/api/installments/${created.body._id}`)
      .set('Cookie', user.cookie);
    expect(read.body).toEqual(created.body);
  });

  it.each([
    ['missing', {}],
    ['unknown', { currency: 'XAU' }],
    ['in lowercase', { currency: 'usd' }],
    ['not a text', { currency: { $ne: '' } }],
  ])('answers 400 CURRENCY_INVALID when it is %s', async (_case, body) => {
    const before = (await getMe()).body;
    const res = await patchMe(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: 'CURRENCY_INVALID' });
    expect((await getMe()).body).toEqual(before);
  });

  it('answers 401 without a login', async () => {
    const answers = [
      await api().get('/api/auth/me'),
      await api().patch('/api/auth/me').send({ currency: 'USD' }),
    ];
    for (const res of answers) {
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'TOKEN_NOT_PROVIDED' });
    }
  });
});
