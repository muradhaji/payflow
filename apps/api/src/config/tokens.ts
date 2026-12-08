// Login lifetimes (spec 010), in one place so tests can reason about them.

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// The access token (JWT in payflow_session). 30 days until the web app
// refreshes by itself (010/T2); then 15 minutes (010/T4).
export const ACCESS_TOKEN_MS = 30 * DAY;

// A refresh token lasts 30 days from its last use (sliding).
export const REFRESH_TOKEN_MS = 30 * DAY;

// A login without "remember me" ends 24 hours after it started.
export const NOT_REMEMBERED_LOGIN_MS = DAY;

// Two tabs can send the same refresh token at once; a second use this soon
// after the first is not treated as reuse.
export const REFRESH_REUSE_GRACE_MS = 10 * 1000;
