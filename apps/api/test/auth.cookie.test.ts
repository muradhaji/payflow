import request from 'supertest';
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import {
  api,
  installmentPayload,
  TEST_PASSWORD,
  uniqueUsername,
} from './helpers';

// The login cookie (spec 009): login and sign-up set it, protected routes
// read it, and logout and account deletion clear it.
const COOKIE = 'payflow_session';
// The access token lasts 15 minutes (spec 010).
const FIFTEEN_MINUTES = 15 * 60;

const setCookie = (res: request.Response): string => {
  const header = res.headers['set-cookie'] as unknown as string[] | undefined;
  return header?.find((c) => c.startsWith(`${COOKIE}=`)) ?? '';
};

// A supertest agent keeps cookies between requests, like a browser.
const signUp = async () => {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/signup')
    .send({ username: uniqueUsername(), password: TEST_PASSWORD });
  expect(res.status).toBe(201);
  return { agent, res };
};

const agents: request.Agent[] = [];
const newAgent = async () => {
  const signed = await signUp();
  agents.push(signed.agent);
  return signed;
};

// Deletes every account the tests created (a no-op for deleted ones).
afterAll(async () => {
  for (const agent of agents) {
    await agent.delete('/api/auth/me').send({ password: TEST_PASSWORD });
  }
});

describe('the login cookie', () => {
  it('is set by sign-up with HttpOnly, SameSite=Lax, Path=/api and 15 minutes', async () => {
    const { res } = await newAgent();
    const cookie = setCookie(res);
    expect(cookie).toMatch(new RegExp(`^${COOKIE}=[^;]+`));
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toContain('Path=/api');
    expect(cookie).toContain(`Max-Age=${FIFTEEN_MINUTES}`);
  });

  it('is set by login', async () => {
    const { res: signedUp } = await newAgent();
    const res = await api()
      .post('/api/auth/login')
      .send({ username: signedUp.body.username, password: TEST_PASSWORD });
    expect(res.status).toBe(200);
    expect(setCookie(res)).toMatch(new RegExp(`^${COOKIE}=[^;]+`));
  });

  describe('Secure flag', () => {
    const before = process.env.COOKIE_SECURE;
    afterEach(() => {
      process.env.COOKIE_SECURE = before;
    });

    it('is on unless COOKIE_SECURE is "false"', async () => {
      delete process.env.COOKIE_SECURE;
      const { res } = await newAgent();
      expect(setCookie(res)).toContain('Secure');
    });

    it('is off with COOKIE_SECURE=false (local development)', async () => {
      process.env.COOKIE_SECURE = 'false';
      const { res } = await newAgent();
      expect(setCookie(res)).not.toContain('Secure');
    });
  });

  it('logs the user in on protected routes, without an Authorization header', async () => {
    const { agent } = await newAgent();
    const created = await agent
      .post('/api/installments')
      .send(installmentPayload());
    expect(created.status).toBe(201);

    const list = await agent.get('/api/installments');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('answers 401 TOKEN_INVALID when the cookie holds a bad token', async () => {
    const res = await api()
      .get('/api/installments')
      .set('Cookie', `${COOKIE}=not-a-jwt`);
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ message: 'TOKEN_INVALID' });
  });

  it('is cleared by POST /api/auth/logout, which answers 204', async () => {
    const { agent } = await newAgent();
    const res = await agent.post('/api/auth/logout');
    expect(res.status).toBe(204);
    expect(setCookie(res)).toMatch(
      new RegExp(`^${COOKIE}=;.*Expires=Thu, 01 Jan 1970`)
    );

    const after = await agent.get('/api/installments');
    expect(after.status).toBe(401);
    expect(after.body).toEqual({ message: 'TOKEN_NOT_PROVIDED' });
  });

  it('logout answers 204 without a login too', async () => {
    const res = await api().post('/api/auth/logout');
    expect(res.status).toBe(204);
  });

  it('is cleared when the account is deleted', async () => {
    const { agent } = await newAgent();
    const res = await agent
      .delete('/api/auth/me')
      .send({ password: TEST_PASSWORD });
    expect(res.status).toBe(200);
    expect(setCookie(res)).toMatch(
      new RegExp(`^${COOKIE}=;.*Expires=Thu, 01 Jan 1970`)
    );
  });
});

describe('Cache-Control on API answers', () => {
  // Vercel may cache proxied answers (spec 009), so none may be stored.
  it.each([
    ['a success', () => api().post('/api/auth/logout')],
    ['an error', () => api().get('/api/installments')],
    ['an unknown route', () => api().get('/api/nothing-here')],
  ])('is "private, no-store" on %s', async (_case, send) => {
    const res = await send();
    expect(res.headers['cache-control']).toBe('private, no-store');
  });

  it('is "private, no-store" on a logged-in answer', async () => {
    const { agent } = await newAgent();
    const res = await agent.get('/api/installments');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('private, no-store');
  });
});
