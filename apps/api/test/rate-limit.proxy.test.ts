import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  api,
  createUser,
  deleteUser,
  TEST_PASSWORD,
  TestUser,
  uniqueUsername,
} from './helpers';

// Behind the Vercel rewrite (spec 009) a request passes two proxies, Vercel
// then Render, so X-Forwarded-For reads "visitor, vercel". The limits must
// count the visitor, not Vercel's rotating servers. Failed logins are also
// counted per username, so a faked visitor address does not help a guesser.
// Counts live in memory per test file; keep the request counts here exact.
const LIMIT = 10;

// A different Vercel server for each request, as seen on production.
const via = (visitor: string, i: number) => `${visitor}, 198.51.100.${i + 1}`;

const login = (username: string, password: string, forwarded: string) =>
  api()
    .post('/api/auth/login')
    .set('X-Forwarded-For', forwarded)
    .send({ username, password });

let user: TestUser;
let other: TestUser;

beforeAll(async () => {
  user = await createUser();
  other = await createUser();
});

afterAll(async () => {
  await deleteUser(user);
  await deleteUser(other);
});

describe('login limit per visitor, behind two proxies', () => {
  it('counts one visitor across rotating Vercel servers, and not other visitors', async () => {
    const visitor = '203.0.113.7';
    // Unknown usernames, so only the per-visitor count reaches 10.
    for (let i = 0; i < LIMIT; i++) {
      const res = await login(
        uniqueUsername(),
        'Wrongpass123',
        via(visitor, i)
      );
      expect(res.status).toBe(401);
    }

    const blocked = await login(
      uniqueUsername(),
      'Wrongpass123',
      via(visitor, 50)
    );
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ message: 'TOO_MANY_REQUESTS' });

    const someoneElse = await login(
      other.username,
      TEST_PASSWORD,
      via('203.0.113.8', 51)
    );
    expect(someoneElse.status).toBe(200);
  });
});

describe('login limit per username', () => {
  it('answers 429 after 10 failed logins for one account, from any address', async () => {
    for (let i = 0; i < LIMIT; i++) {
      // A new visitor address every time, as a guesser faking it would send.
      const res = await login(
        user.username,
        'Wrongpass123',
        via(`192.0.2.${i + 1}`, i)
      );
      expect(res.status).toBe(401);
    }

    const blocked = await login(
      user.username,
      TEST_PASSWORD,
      via('192.0.2.200', 60)
    );
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ message: 'TOO_MANY_REQUESTS' });
  });

  it('does not block other accounts from the same address', async () => {
    const res = await login(
      other.username,
      TEST_PASSWORD,
      via('192.0.2.1', 61)
    );
    expect(res.status).toBe(200);
  });
});
