import jwt from 'jsonwebtoken';

import { ACCESS_TOKEN_MS } from '../config/tokens';

export const generateToken = (id: string): string => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not defined');

  // typ marks an access token; tokens from before spec 010 lack it and are
  // refused (protect), so those logins end once.
  return jwt.sign({ id, typ: 'access' }, process.env.JWT_SECRET, {
    expiresIn: Math.floor(ACCESS_TOKEN_MS / 1000),
  });
};
