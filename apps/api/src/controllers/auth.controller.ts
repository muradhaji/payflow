import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';

import { User, type IUser } from '../models/user.model';
import { Installment } from '../models/installment.model';
import { Label } from '../models/label.model';

import { RefreshToken } from '../models/refreshToken.model';
import { generateToken } from '../utils/generateToken';
import { clearSessionCookie, setSessionCookie } from '../utils/sessionCookie';
import {
  clearRefreshCookie,
  hashRefreshToken,
  issueRefreshToken,
  REFRESH_COOKIE,
  startLogin,
} from '../utils/refreshToken';
import { REFRESH_REUSE_GRACE_MS } from '../config/tokens';

import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  type UpdateUserInput,
} from '@payflow/schemas';

// What the API tells about a user; never the password hash.
const userBody = ({ _id, username, currency }: IUser) => ({
  _id,
  username,
  currency,
});

export const signup = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hashedPassword });

  // Sign-up has no "remember me" box: it always remembers (spec 010).
  await startLogin(res, user._id, true);
  res.status(201).json(userBody(user));
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { password } = req.body;

  const isMatch = await bcrypt.compare(password, req.user!.password);

  if (!isMatch) {
    res.status(401).json({ message: ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS });
    return;
  }

  await startLogin(res, req.user!._id, req.body.remember === true);
  res.status(200).json(userBody(req.user!));
};

const clearLoginCookies = (res: Response): void => {
  clearSessionCookie(res);
  clearRefreshCookie(res);
};

const refreshCookie = (req: Request): string | null => {
  const value: unknown = req.cookies?.[REFRESH_COOKIE];
  return typeof value === 'string' && value ? value : null;
};

// Rotation with reuse detection (spec 010). A used token that comes back
// more than 10 seconds later means someone has a copy: the whole login
// (family) ends. Sooner, it is a second tab: the first request already set
// the new cookies in the shared browser, so nothing new is issued.
export const refresh = async (req: Request, res: Response): Promise<void> => {
  const refuse = () => {
    clearLoginCookies(res);
    res
      .status(401)
      .json({ message: ERROR_MESSAGES.AUTH.REFRESH_TOKEN_INVALID });
  };

  const value = refreshCookie(req);
  const token = value
    ? await RefreshToken.findOne({ tokenHash: hashRefreshToken(value) })
    : null;
  if (!token) return refuse();

  const now = Date.now();
  if (token.expiresAt.getTime() <= now) {
    await RefreshToken.deleteMany({ family: token.family });
    return refuse();
  }

  if (token.usedAt) {
    if (now - token.usedAt.getTime() < REFRESH_REUSE_GRACE_MS) {
      res.status(204).end();
      return;
    }
    await RefreshToken.deleteMany({ family: token.family });
    return refuse();
  }

  // Claimed atomically: of two requests at the same moment, one rotates.
  const claimed = await RefreshToken.findOneAndUpdate(
    { _id: token._id, usedAt: null },
    { usedAt: new Date(now) }
  );
  if (!claimed) {
    res.status(204).end();
    return;
  }

  setSessionCookie(res, generateToken(token.user.toString()));
  await issueRefreshToken(res, {
    user: token.user,
    family: token.family,
    remember: token.remember,
    loginExpiresAt: token.loginExpiresAt,
  });
  res.status(204).end();
};

// Ends this login on the server and clears both cookies, which page scripts
// can't. Works without a login, so stale cookies can always be cleared.
export const logout = async (req: Request, res: Response): Promise<void> => {
  const value = refreshCookie(req);
  if (value) {
    const token = await RefreshToken.findOne({
      tokenHash: hashRefreshToken(value),
    });
    if (token) await RefreshToken.deleteMany({ family: token.family });
  }
  clearLoginCookies(res);
  res.status(204).end();
};

// Ends every login of the user, on every device (spec 010).
export const logoutAll = async (req: Request, res: Response): Promise<void> => {
  await RefreshToken.deleteMany({ user: req.user!._id });
  clearLoginCookies(res);
  res.status(204).end();
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  res.status(200).json(userBody(req.user!));
};

// Only the currency can change; amounts are not converted (spec 012).
export const updateMe = async (req: Request, res: Response): Promise<void> => {
  const { currency } = req.body as UpdateUserInput;

  const user = await User.findByIdAndUpdate(
    req.user!._id,
    { currency },
    { returnDocument: 'after' }
  );
  // The account was deleted in the meantime, from another device.
  if (!user) {
    res.status(401).json({ message: ERROR_MESSAGES.AUTH.USER_NOT_FOUND });
    return;
  }

  res.status(200).json(userBody(user));
};

export const deleteMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const { password } = req.body;

    const isMatch = await bcrypt.compare(password, req.user!.password);
    if (!isMatch) {
      res.status(401).json({ message: ERROR_MESSAGES.AUTH.PASSWORD_INCORRECT });
      return;
    }

    await Installment.deleteMany({ user: req.user!._id });
    await Label.deleteMany({ user: req.user!._id });

    await User.findByIdAndDelete(req.user!._id);
    await RefreshToken.deleteMany({ user: req.user!._id });

    clearLoginCookies(res);
    res.status(200).json({ message: SUCCESS_MESSAGES.AUTH.USER_DELETED });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
};
