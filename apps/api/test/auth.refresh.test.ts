import { createHash } from 'node:crypto';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import app from '../src/app';
import { RefreshToken } from '../src/models/refreshToken.model';
import { User } from '../src/models/user.model';
import { api, TEST_PASSWORD, uniqueUsername } from './helpers';

// Refresh tokens (spec 010): login and sign-up set payflow_refresh next to
// the access cookie; POST /api/auth/refresh rotates it; a reused refresh
// token ends its login; logout and logout-all end logins on the server.
// Time moves with fake Dates, so 24 hours or 30 days pass instantly.
// This file signs up 5 users (the sign-up limit is 10 per file); other
// tests log in again as `main`, which starts a new login (family) each time.
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const THIRTY_DAYS_S = 30 * 24 * 60 * 60;

const cookies = (res: request.Response): string[] =>
  (res.headers['set-cookie'] as unknown as string[] | undefined) ?? [];
const cookieLine = (res: request.Response, name: string) =>
  cookies(res).find((c) => c.startsWith(`${name}=`)) ?? '';
const cookieValue = (res: request.Response, name: string) =>
  cookieLine(res, name)
    .split(';')[0]
    .slice(name.length + 1);

interface Login {
  username: string;
  session: string;
  refresh: string;
}

const pair = (l: Pick<Login, 'session' | 'refresh'>) =>
  `payflow_session=${l.session}; payflow_refresh=${l.refresh}`;

const users: string[] = [];

const signUp = async (): Promise<Login> => {
  const username = uniqueUsername();
  const res = await api()
    .post('/api/auth/signup')
    .send({ username, password: TEST_PASSWORD });
  expect(res.status).toBe(201);
  users.push(username);
  return {
    username,
    session: cookieValue(res, 'payflow_session'),
    refresh: cookieValue(res, 'payflow_refresh'),
  };
};

const logIn = async (username: string, remember?: boolean) => {
  const res = await api()
    .post('/api/auth/login')
    .send({ username, password: TEST_PASSWORD, remember });
  expect(res.status).toBe(200);
  return {
    res,
    login: {
      username,
      session: cookieValue(res, 'payflow_session'),
      refresh: cookieValue(res, 'payflow_refresh'),
    },
  };
};

let main: Login;
beforeAll(async () => {
  main = await signUp();
});
// A new remembered login of `main`.
const fresh = async () => (await logIn(main.username, true)).login;

const refresh = (refreshValue?: string) => {
  const req = api().post('/api/auth/refresh');
  return refreshValue
    ? req.set('Cookie', `payflow_refresh=${refreshValue}`)
    : req;
};

const expectRefused = async (refreshValue: string) => {
  const res = await refresh(refreshValue);
  expect(res.status).toBe(401);
  expect(res.body).toEqual({ message: 'REFRESH_TOKEN_INVALID' });
};

const at = (ms: number) => vi.setSystemTime(new Date(Date.now() + ms));

afterEach(() => {
  vi.useRealTimers();
});

afterAll(async () => {
  for (const username of users) {
    const user = await User.findOne({ username });
    if (user) {
      await RefreshToken.deleteMany({ user: user._id });
      await user.deleteOne();
    }
  }
});

describe('the refresh cookie', () => {
  it('is set by sign-up: HttpOnly, SameSite=Lax, Path=/api/auth, 30 days', async () => {
    const res = await api()
      .post('/api/auth/signup')
      .send({ username: uniqueUsername(), password: TEST_PASSWORD });
    users.push(res.body.username);
    const line = cookieLine(res, 'payflow_refresh');
    expect(line).toMatch(/^payflow_refresh=[^;]+/);
    expect(line).toContain('HttpOnly');
    expect(line).toContain('SameSite=Lax');
    expect(line).toContain('Path=/api/auth');
    expect(line).toContain(`Max-Age=${THIRTY_DAYS_S}`);
  });

  it('is stored only as a hash', async () => {
    const { refresh: value } = await fresh();
    const hash = createHash('sha256').update(value).digest('hex');
    expect(await RefreshToken.countDocuments({ tokenHash: hash })).toBe(1);
    expect(await RefreshToken.countDocuments({ tokenHash: value })).toBe(0);
  });

  it('lasts 30 days on a login with remember: true', async () => {
    const { res } = await logIn(main.username, true);
    expect(cookieLine(res, 'payflow_refresh')).toContain(
      `Max-Age=${THIRTY_DAYS_S}`
    );
  });

  it.each([
    ['remember: false', false],
    ['no remember field', undefined],
  ])(
    'is a session cookie (no expiry date) on a login with %s',
    async (_case, remember) => {
      const { res } = await logIn(main.username, remember);
      const line = cookieLine(res, 'payflow_refresh');
      expect(line).toMatch(/^payflow_refresh=[^;]+/);
      expect(line).not.toContain('Max-Age');
      expect(line).not.toContain('Expires');
    }
  );

  it('answers 400 REMEMBER_INVALID when remember is not true or false', async () => {
    const res = await api().post('/api/auth/login').send({
      username: uniqueUsername(),
      password: TEST_PASSWORD,
      remember: 'yes',
    });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: 'REMEMBER_INVALID' });
  });
});

describe('POST /api/auth/refresh', () => {
  it('answers 401 REFRESH_TOKEN_INVALID without a refresh cookie or with an unknown one', async () => {
    for (const res of [await refresh(), await refresh('not-a-real-token')]) {
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'REFRESH_TOKEN_INVALID' });
    }
  });

  it('rotates: new access and refresh cookies; the new access cookie works', async () => {
    const first = await fresh();
    const res = await refresh(first.refresh);
    expect(res.status).toBe(204);
    const next = {
      session: cookieValue(res, 'payflow_session'),
      refresh: cookieValue(res, 'payflow_refresh'),
    };
    expect(next.session).toBeTruthy();
    expect(next.refresh).toBeTruthy();
    expect(next.refresh).not.toBe(first.refresh);

    const list = await api()
      .get('/api/installments')
      .set('Cookie', `payflow_session=${next.session}`);
    expect(list.status).toBe(200);
  });

  it('treats a second use within 10 seconds as two tabs: 204, no new cookies, login kept', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const first = await fresh();
    const rotated = await refresh(first.refresh);
    const next = cookieValue(rotated, 'payflow_refresh');

    at(5 * 1000);
    const again = await refresh(first.refresh);
    expect(again.status).toBe(204);
    expect(cookies(again)).toEqual([]);

    expect((await refresh(next)).status).toBe(204);
  });

  it('ends the login when a used refresh token comes back later (reuse)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const first = await fresh();
    const rotated = await refresh(first.refresh);
    const next = cookieValue(rotated, 'payflow_refresh');

    at(MINUTE);
    await expectRefused(first.refresh);
    // The newest token of the chain is refused too: the copy and the real
    // user both have to log in again.
    await expectRefused(next);
  });

  it('keeps a remembered login alive while it is used at least every 30 days', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { refresh: r0 } = await fresh();
    at(29 * DAY);
    const res1 = await refresh(r0);
    expect(res1.status).toBe(204);
    at(29 * DAY);
    const res2 = await refresh(cookieValue(res1, 'payflow_refresh'));
    expect(res2.status).toBe(204);
  });

  it('ends a remembered login after 30 days without use', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { refresh: r0 } = await fresh();
    at(30 * DAY + MINUTE);
    await expectRefused(r0);
  });

  it('ends a login without remember me 24 hours after it started, however often it refreshes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { login } = await logIn(main.username, false);

    at(12 * HOUR);
    const res = await refresh(login.refresh);
    expect(res.status).toBe(204);
    expect(cookieLine(res, 'payflow_refresh')).not.toContain('Max-Age');

    at(12 * HOUR + MINUTE);
    await expectRefused(cookieValue(res, 'payflow_refresh'));
  });

  it('has its own rate limit: 60 per address in 15 minutes', async () => {
    const res = await refresh();
    expect(res.headers['ratelimit-policy']).toMatch(/^"?60-in-15min/);
  });
});

describe('ending logins', () => {
  it('logout ends this login on the server and clears both cookies', async () => {
    const login = await fresh();
    const res = await api().post('/api/auth/logout').set('Cookie', pair(login));
    expect(res.status).toBe(204);
    expect(cookieLine(res, 'payflow_refresh')).toMatch(
      /^payflow_refresh=;.*Expires=Thu, 01 Jan 1970/
    );
    await expectRefused(login.refresh);
  });

  it('logout-all ends every login of the user, and no one else’s', async () => {
    const a = await signUp();
    const { login: a2 } = await logIn(a.username, true);
    const b = await signUp();

    const res = await api()
      .post('/api/auth/logout-all')
      .set('Cookie', pair(a2));
    expect(res.status).toBe(204);
    expect(cookieLine(res, 'payflow_session')).toMatch(
      /^payflow_session=;.*Expires=Thu, 01 Jan 1970/
    );

    await expectRefused(a.refresh);
    await expectRefused(a2.refresh);
    expect((await refresh(b.refresh)).status).toBe(204);
  });

  it('logout-all answers 401 without a login', async () => {
    const res = await api().post('/api/auth/logout-all');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'TOKEN_NOT_PROVIDED' });
  });

  it('deleting the account removes its refresh tokens', async () => {
    const user = await signUp();
    const id = (await User.findOne({ username: user.username }))!._id;
    expect(await RefreshToken.countDocuments({ user: id })).toBe(1);

    const res = await request
      .agent(app)
      .delete('/api/auth/me')
      .set('Cookie', pair(user))
      .send({ password: TEST_PASSWORD });
    expect(res.status).toBe(200);
    expect(await RefreshToken.countDocuments({ user: id })).toBe(0);
  });
});

describe('the refresh token store', () => {
  it('has a TTL index on expiresAt, so old tokens are removed by themselves', () => {
    const ttl = RefreshToken.schema
      .indexes()
      .find(([fields]) => 'expiresAt' in fields);
    expect(ttl?.[1]).toMatchObject({ expireAfterSeconds: 0 });
  });
});
