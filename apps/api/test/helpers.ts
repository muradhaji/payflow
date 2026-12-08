import { randomBytes } from 'node:crypto';
import request from 'supertest';
import app from '../src/app';

// Tests compare error codes as plain strings (e.g. 'INVALID_CREDENTIALS'),
// not ERROR_MESSAGES constants: the web app relies on the exact text, so a
// renamed code must fail a test instead of passing unnoticed.
export const api = () => request(app);

// Meets the sign-up rules: 8–20 characters, letters and at least one digit.
export const TEST_PASSWORD = 'Testpass123';

// cookie: the login cookie as a Cookie header value (spec 009), e.g.
// "payflow_session=eyJ…". Send it with .set('Cookie', user.cookie).
export interface TestUser {
  _id: string;
  username: string;
  cookie: string;
}

// The login cookie from a login or sign-up answer, ready for a Cookie header.
export function sessionCookie(res: request.Response): string {
  const header = res.headers['set-cookie'] as unknown as string[] | undefined;
  const cookie = header?.find((c) => c.startsWith('payflow_session='));
  if (!cookie) throw new Error('No login cookie in the answer');
  return cookie.split(';')[0];
}

// Usernames allow only lowercase letters and digits, 6–20 characters.
// "t" + 12 random characters never collides with another run.
export function uniqueUsername(): string {
  return `t${randomBytes(6).toString('hex')}`;
}

// Signs up a new user through the API.
export async function createUser(): Promise<TestUser> {
  const username = uniqueUsername();
  const res = await api()
    .post('/api/auth/signup')
    .send({ username, password: TEST_PASSWORD });
  if (res.status !== 201) {
    throw new Error(
      `Sign-up failed: ${res.status} ${JSON.stringify(res.body)}`
    );
  }
  return { ...res.body, cookie: sessionCookie(res) };
}

// Deletes the user and all their installments through the API.
export async function deleteUser(user: TestUser): Promise<void> {
  await api()
    .delete('/api/auth/me')
    .set('Cookie', user.cookie)
    .send({ password: TEST_PASSWORD });
}

// A valid body for POST /api/installments: 300 in 3 monthly payments.
export function installmentPayload(title = 'Test phone') {
  return {
    title,
    amount: 300,
    monthCount: 3,
    startDate: '2026-01-15',
    monthlyPayments: [
      { date: '2026-01-15', amount: 100 },
      { date: '2026-02-15', amount: 100 },
      { date: '2026-03-15', amount: 100 },
    ],
  };
}
