import { NextFunction, Request, Response } from 'express';

import { ERROR_MESSAGES } from '@payflow/schemas';

import { isAllowed } from '../config/cors';

const CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// The login is a cookie (spec 009), which a browser also attaches to a
// request another site starts. Browsers always send Origin on such requests,
// so a changing request from a site outside the CORS list is refused before
// anything runs. Requests without Origin (curl, the tests) are not browser
// cross-site requests and pass.
export const checkOrigin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const origin = req.header('Origin');
  if (CHANGING_METHODS.has(req.method) && origin && !isAllowed(origin, req)) {
    res.status(403).json({ message: ERROR_MESSAGES.ORIGIN_NOT_ALLOWED });
    return;
  }
  next();
};
