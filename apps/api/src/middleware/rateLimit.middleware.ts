import { rateLimit, Options } from 'express-rate-limit';

import { ERROR_MESSAGES } from '@payflow/schemas';

// At most 10 counted requests per IP in 15 minutes, then 429.
// Counts are kept in memory, which works for one server (Render).
const shared: Partial<Options> = {
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ message: ERROR_MESSAGES.TOO_MANY_REQUESTS });
  },
};

// Login: only failed attempts count, so normal users are never blocked.
export const loginLimiter = rateLimit({
  ...shared,
  skipSuccessfulRequests: true,
});

// Login, per username: 10 failed attempts for one account in 15 minutes,
// from any address. The visitor's address can be faked by calling Render
// directly (app.ts), so this limit is what stops guessing one password.
export const loginUsernameLimiter = rateLimit({
  ...shared,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `user:${String(req.body.username).toLowerCase()}`,
  // A missing or non-text username fails validation right after.
  skip: (req) => typeof req.body.username !== 'string',
});

// Refresh (spec 010): every attempt counts, generously, so refresh values
// can't be probed. A normal tab refreshes every 15 minutes at most.
export const refreshLimiter = rateLimit({ ...shared, limit: 60 });

// Sign-up: every attempt counts, to slow down mass account creation.
export const signupLimiter = rateLimit(shared);
