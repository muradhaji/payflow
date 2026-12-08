import { CookieOptions, Response } from 'express';

import { ACCESS_TOKEN_MS } from '../config/tokens';

// The login cookie (spec 009). httpOnly keeps the token away from page
// scripts; the browser sends it with every request to /api.
export const SESSION_COOKIE = 'payflow_session';

// Read on every call: COOKIE_SECURE=false is set only for local
// development and the tests, where requests use plain http.
const options = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  path: '/api',
  secure: process.env.COOKIE_SECURE !== 'false',
});

// The same lifetime as the access token (config/tokens.ts).
export const setSessionCookie = (res: Response, token: string): void => {
  res.cookie(SESSION_COOKIE, token, { ...options(), maxAge: ACCESS_TOKEN_MS });
};

export const clearSessionCookie = (res: Response): void => {
  res.clearCookie(SESSION_COOKIE, options());
};
