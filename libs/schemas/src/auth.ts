import { z } from 'zod';

import { AUTH_ERROR_MESSAGES } from './messages.js';
import { REGEX } from './regex.js';
import { VALIDATION } from './validation.js';

// Every message is an error code (see messages.ts). The API answers the first
// issue, so the checks are listed in the order they should be reported.
// A missing, null, empty or other "falsy" value counts as missing.

const username = z
  .string({
    error: (issue) =>
      issue.input
        ? AUTH_ERROR_MESSAGES.USERNAME_INVALID
        : AUTH_ERROR_MESSAGES.USERNAME_REQUIRED,
  })
  .min(1, AUTH_ERROR_MESSAGES.USERNAME_REQUIRED)
  .min(
    VALIDATION.AUTH.USERNAME_MIN_LENGTH,
    AUTH_ERROR_MESSAGES.USERNAME_MIN_LENGTH
  )
  .max(
    VALIDATION.AUTH.USERNAME_MAX_LENGTH,
    AUTH_ERROR_MESSAGES.USERNAME_MAX_LENGTH
  )
  .regex(REGEX.AUTH.USERNAME, AUTH_ERROR_MESSAGES.USERNAME_INVALID);

// Any non-empty string; used where the password is only compared.
const passwordInput = z
  .string({
    error: (issue) =>
      issue.input
        ? AUTH_ERROR_MESSAGES.PASSWORD_INVALID
        : AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED,
  })
  .min(1, AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED);

const password = passwordInput
  .min(
    VALIDATION.AUTH.PASSWORD_MIN_LENGTH,
    AUTH_ERROR_MESSAGES.PASSWORD_MIN_LENGTH
  )
  .max(
    VALIDATION.AUTH.PASSWORD_MAX_LENGTH,
    AUTH_ERROR_MESSAGES.PASSWORD_MAX_LENGTH
  )
  .regex(REGEX.AUTH.PASSWORD, AUTH_ERROR_MESSAGES.PASSWORD_INVALID);

export const signupSchema = z.object({ username, password });

// remember: keep the login for 30 days (spec 010); missing means false.
const remember = z
  .boolean({ error: AUTH_ERROR_MESSAGES.REMEMBER_INVALID })
  .optional();

export const loginSchema = z.object({ username, password, remember });

export const deleteAccountSchema = z.object({ password: passwordInput });
