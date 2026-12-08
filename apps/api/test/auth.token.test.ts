import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { api, createUser, deleteUser } from './helpers';

// Every route that needs a login, checked with missing and bad tokens.
// The request bodies don't matter: the token check runs first.
const someId = new Types.ObjectId().toString();
const protectedRoutes = [
  ['DELETE', '/api/auth/me'],
  ['GET', '/api/installments'],
  ['POST', '/api/installments'],
  ['PATCH', '/api/installments/payments'],
  ['GET', `/api/installments/${someId}`],
  ['PUT', `/api/installments/${someId}`],
  ['DELETE', `/api/installments/${someId}`],
] as const;

// The login is the payflow_session cookie (spec 009); the Bearer header is
// no longer accepted.
function send(
  method: string,
  path: string,
  headers: Record<string, string> = {}
) {
  const req = {
    GET: () => api().get(path),
    POST: () => api().post(path),
    PUT: () => api().put(path),
    PATCH: () => api().patch(path),
    DELETE: () => api().delete(path),
  }[method]!();
  return req.set(headers);
}

const sign = (id: string, secret: string, expiresIn: number | `${number}d`) =>
  jwt.sign({ id }, secret, { expiresIn });

let deletedUserCookie: string;

beforeAll(async () => {
  // The auth check logs every rejected token; keep the test output readable.
  vi.spyOn(console, 'error').mockImplementation(() => {});

  // One sign-up for the whole file (the sign-up limit is 10 per file).
  const user = await createUser();
  await deleteUser(user);
  deletedUserCookie = user.cookie;
});

afterAll(() => {
  vi.restoreAllMocks();
});

describe.each(protectedRoutes)(
  '%s %s without a valid login',
  (method, path) => {
    it.each([
      ['no cookie', {}],
      ['an empty cookie', { Cookie: 'payflow_session=' }],
      ['another cookie only', { Cookie: 'theme=dark' }],
      [
        'a valid token as a Bearer header',
        {
          Authorization: `Bearer ${sign(someId, process.env.JWT_SECRET!, '30d')}`,
        },
      ],
    ])('answers 401 TOKEN_NOT_PROVIDED for %s', async (_case, headers) => {
      const res = await send(method, path, headers);
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'TOKEN_NOT_PROVIDED' });
    });

    it.each([
      ['a token that is not a JWT', () => 'not-a-jwt'],
      [
        'a token signed with another secret',
        () => sign(someId, randomBytes(32).toString('hex'), '30d'),
      ],
      ['an expired token', () => sign(someId, process.env.JWT_SECRET!, -60)],
      [
        'a valid token from before spec 010 (no typ: access)',
        () => sign(someId, process.env.JWT_SECRET!, '30d'),
      ],
    ])('answers 401 TOKEN_INVALID for %s', async (_case, token) => {
      const res = await send(method, path, {
        Cookie: `payflow_session=${token()}`,
      });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'TOKEN_INVALID' });
    });

    it('answers 401 USER_NOT_FOUND for the token of a deleted user', async () => {
      const res = await send(method, path, { Cookie: deletedUserCookie });
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ message: 'USER_NOT_FOUND' });
    });
  }
);

describe('access token lifetime (spec 010)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('works for 15 minutes, then answers 401 TOKEN_INVALID (the client refreshes)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const user = await createUser();
    try {
      vi.setSystemTime(new Date(Date.now() + 14 * 60 * 1000));
      const fresh = await api()
        .get('/api/installments')
        .set('Cookie', user.cookie);
      expect(fresh.status).toBe(200);

      vi.setSystemTime(new Date(Date.now() + 2 * 60 * 1000));
      const stale = await api()
        .get('/api/installments')
        .set('Cookie', user.cookie);
      expect(stale.status).toBe(401);
      expect(stale.body).toEqual({ message: 'TOKEN_INVALID' });
    } finally {
      vi.useRealTimers();
      await deleteUser(user);
    }
  });
});
