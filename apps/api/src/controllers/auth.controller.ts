import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';

import { User } from '../models/user.model';
import { Installment } from '../models/installment.model';

import { generateToken } from '../utils/generateToken';
import { clearSessionCookie, setSessionCookie } from '../utils/sessionCookie';

import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '@payflow/schemas';

export const signup = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hashedPassword });
  const token = generateToken(user._id.toString());

  setSessionCookie(res, token);
  res.status(201).json({ _id: user._id, username: user.username, token });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { password } = req.body;

  const isMatch = await bcrypt.compare(password, req.user!.password);

  if (!isMatch) {
    res.status(401).json({ message: ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS });
    return;
  }

  const token = generateToken(req.user!._id.toString());

  setSessionCookie(res, token);
  res.status(200).json({
    _id: req.user!._id,
    username: req.user!.username,
    token,
  });
};

// Page scripts can't remove an httpOnly cookie, so logging out needs the
// API. Works without a login, so a stale cookie can always be cleared.
export const logout = (_req: Request, res: Response): void => {
  clearSessionCookie(res);
  res.status(204).end();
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

    await User.findByIdAndDelete(req.user!._id);

    clearSessionCookie(res);
    res.status(200).json({ message: SUCCESS_MESSAGES.AUTH.USER_DELETED });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: ERROR_MESSAGES.UNKNOWN });
  }
};
