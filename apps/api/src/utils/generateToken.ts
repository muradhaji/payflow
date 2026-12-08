import jwt from 'jsonwebtoken';

import { ACCESS_TOKEN_MS } from '../config/tokens';

export const generateToken = (id: string): string => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not defined');

  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: Math.floor(ACCESS_TOKEN_MS / 1000),
  });
};
