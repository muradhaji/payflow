// Login lifetimes (spec 010), in one place so tests can reason about them.

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// The access token (JWT in payflow_session). Short, so a copied one is
// useful only briefly; the web app refreshes it by itself.
export const ACCESS_TOKEN_MS = 15 * MINUTE;

// A refresh token lasts 30 days from its last use (sliding).
export const REFRESH_TOKEN_MS = 30 * DAY;

// A login without "remember me" ends 24 hours after it started.
export const NOT_REMEMBERED_LOGIN_MS = DAY;

// Two tabs can send the same refresh token at once; a second use this soon
// after the first is not treated as reuse.
export const REFRESH_REUSE_GRACE_MS = 10 * 1000;
