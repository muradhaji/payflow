import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

import { User } from '../models/user.model';
import { SESSION_COOKIE } from '../utils/sessionCookie';

import { ERROR_MESSAGES } from '@payflow/schemas';

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // The login is only the httpOnly cookie (spec 009); an Authorization
    // header is ignored.
    const token: unknown = req.cookies?.[SESSION_COOKIE];

    if (typeof token !== 'string' || !token) {
      res.status(401).json({ message: ERROR_MESSAGES.AUTH.TOKEN_NOT_PROVIDED });
      return;
    }

    if (!process.env.JWT_SECRET) {
      res
        .status(500)
        .json({ message: ERROR_MESSAGES.AUTH.TOKEN_SECRET_MISSING });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as {
      id: string;
      typ?: string;
    };

    // Only access tokens (spec 010): older tokens without typ end once.
    if (decoded.typ !== 'access') {
      res.status(401).json({ message: ERROR_MESSAGES.AUTH.TOKEN_INVALID });
      return;
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401).json({ message: ERROR_MESSAGES.AUTH.USER_NOT_FOUND });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: ERROR_MESSAGES.AUTH.TOKEN_INVALID });
  }
};

export const checkDuplicateUsername = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { username } = req.body;

  const userExists = await User.findOne({ username });

  if (userExists) {
    res.status(400).json({ message: ERROR_MESSAGES.AUTH.USERNAME_EXISTS });
    return;
  }

  next();
};

export const checkUserExists = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { username } = req.body;

  const user = await User.findOne({ username });

  if (!user) {
    // Same answer as a wrong password, so login does not reveal which usernames exist.
    res.status(401).json({ message: ERROR_MESSAGES.AUTH.INVALID_CREDENTIALS });
    return;
  }

  req.user = user;

  next();
};
