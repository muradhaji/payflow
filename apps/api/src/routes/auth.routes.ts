import express from 'express';

import {
  signup,
  login,
  logout,
  logoutAll,
  refresh,
  deleteMe,
  getMe,
  updateMe,
} from '../controllers/auth.controller';

import {
  protect,
  checkDuplicateUsername,
  checkUserExists,
} from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  loginLimiter,
  loginUsernameLimiter,
  refreshLimiter,
  signupLimiter,
} from '../middleware/rateLimit.middleware';
import {
  signupSchema,
  loginSchema,
  deleteAccountSchema,
  updateUserSchema,
} from '@payflow/schemas';

const router = express.Router();

// Username and password are checked in two steps around the database lookup,
// so the error order stays as before (e.g. a taken username wins over a weak
// password, and an unknown user answers INVALID_CREDENTIALS).
const signupUsername = validate(signupSchema.pick({ username: true }));
const signupPassword = validate(signupSchema.pick({ password: true }));
const loginUsername = validate(loginSchema.pick({ username: true }));
const loginPassword = validate(loginSchema.pick({ password: true }));
const loginRemember = validate(loginSchema.pick({ remember: true }));

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication
 */

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error / Duplicate username
 */
router.post(
  '/signup',
  signupLimiter,
  signupUsername,
  checkDuplicateUsername,
  signupPassword,
  signup
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 username:
 *                   type: string
 *       400:
 *         description: Invalid username
 *       401:
 *         description: Incorrect username or password (INVALID_CREDENTIALS)
 */
router.post(
  '/login',
  loginLimiter,
  loginUsernameLimiter,
  loginUsername,
  loginRemember,
  checkUserExists,
  loginPassword,
  login
);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get the current user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: _id, username and currency
 *       401:
 *         description: Unauthorized
 *   patch:
 *     summary: Change the current user's currency (amounts are not converted)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currency
 *             properties:
 *               currency:
 *                 type: string
 *                 description: ISO 4217 code of a national currency
 *                 example: USD
 *     responses:
 *       200:
 *         description: _id, username and the new currency
 *       400:
 *         description: CURRENCY_INVALID
 *       401:
 *         description: Unauthorized
 *   delete:
 *     summary: Delete current user
 *     tags: [Auth]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       400:
 *         description: Password required
 *       401:
 *         description: Password incorrect / Unauthorized
 */
/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Get a new access token with the refresh cookie (rotates it)
 *     tags: [Auth]
 *     security: []
 *     responses:
 *       204:
 *         description: New payflow_session and payflow_refresh cookies (none when a second tab refreshed the same token less than 10 seconds ago)
 *       401:
 *         description: REFRESH_TOKEN_INVALID (missing, unknown, expired or reused; a reused token ends its login)
 *       429:
 *         description: TOO_MANY_REQUESTS
 */
router.post('/refresh', refreshLimiter, refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Log out (ends this login on the server, clears both cookies)
 *     tags: [Auth]
 *     security: []
 *     responses:
 *       204:
 *         description: Logged out; the cookies are cleared
 */
router.post('/logout', logout);

/**
 * @swagger
 * /auth/logout-all:
 *   post:
 *     summary: Log out on all devices (ends every login of the user)
 *     tags: [Auth]
 *     responses:
 *       204:
 *         description: Every login ended; this browser's cookies are cleared
 *       401:
 *         description: Not logged in
 */
router.post('/logout-all', protect, logoutAll);

router.get('/me', protect, getMe);
router.patch('/me', protect, validate(updateUserSchema), updateMe);
router.delete('/me', protect, validate(deleteAccountSchema), deleteMe);

export default router;
