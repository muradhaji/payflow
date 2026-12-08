import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { CookieOptions, Response } from 'express';
import { Types } from 'mongoose';

import { NOT_REMEMBERED_LOGIN_MS, REFRESH_TOKEN_MS } from '../config/tokens';
import { RefreshToken } from '../models/refreshToken.model';
import { generateToken } from './generateToken';
import { setSessionCookie } from './sessionCookie';

// The refresh cookie (spec 010): sent only to /api/auth, where refresh,
// logout and logout-all read it.
export const REFRESH_COOKIE = 'payflow_refresh';

const options = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  path: '/api/auth',
  secure: process.env.COOKIE_SECURE !== 'false',
});

export const hashRefreshToken = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

interface FamilyInfo {
  user: Types.ObjectId;
  family: string;
  remember: boolean;
  loginExpiresAt: Date | null;
}

// Stores a new refresh token of the family and sets its cookie: 30 days
// when remembered, else a session cookie (no expiry date).
export const issueRefreshToken = async (
  res: Response,
  { user, family, remember, loginExpiresAt }: FamilyInfo
): Promise<void> => {
  const value = randomBytes(32).toString('base64url');
  const sliding = new Date(Date.now() + REFRESH_TOKEN_MS);
  const expiresAt =
    loginExpiresAt && loginExpiresAt < sliding ? loginExpiresAt : sliding;

  await RefreshToken.create({
    user,
    family,
    tokenHash: hashRefreshToken(value),
    remember,
    loginExpiresAt,
    expiresAt,
  });

  res.cookie(
    REFRESH_COOKIE,
    value,
    remember ? { ...options(), maxAge: REFRESH_TOKEN_MS } : options()
  );
};

// Login and sign-up: an access cookie and the first token of a new family.
export const startLogin = async (
  res: Response,
  user: Types.ObjectId,
  remember: boolean
): Promise<void> => {
  setSessionCookie(res, generateToken(user.toString()));
  await issueRefreshToken(res, {
    user,
    family: randomUUID(),
    remember,
    loginExpiresAt: remember
      ? null
      : new Date(Date.now() + NOT_REMEMBERED_LOGIN_MS),
  });
};

export const clearRefreshCookie = (res: Response): void => {
  res.clearCookie(REFRESH_COOKIE, options());
};
