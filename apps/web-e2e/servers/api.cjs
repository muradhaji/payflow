// Starts the built API for the browser tests, on the test database only.
// CommonJS, because the API is.
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const API = path.resolve(__dirname, '../../api');
// The only database the tests may use, as in the API tests (spec 003).
const TEST_DATABASE = 'payflow-test';

// Locally MONGO_URI_TEST comes from apps/api/.env; in CI it is a secret set
// as an environment variable (dotenv never overrides those).
process.chdir(API);
require(require.resolve('dotenv', { paths: [API] })).config({ quiet: true });

const uri = process.env.MONGO_URI_TEST;
if (!uri) {
  throw new Error(
    'MONGO_URI_TEST is missing. Set it in apps/api/.env (see .env.example).'
  );
}
const database = new URL(uri).pathname.slice(1);
if (database !== TEST_DATABASE) {
  throw new Error(
    `Stopped: MONGO_URI_TEST points to the database "${database}". ` +
      `Only "${TEST_DATABASE}" is allowed.`
  );
}

Object.assign(process.env, {
  MONGO_URI: uri,
  PORT: process.env.E2E_API_PORT,
  CORS_ORIGINS: process.env.E2E_WEB_URL,
  // Tokens only need to be valid inside this run.
  JWT_SECRET: randomBytes(32).toString('hex'),
  // The tests use plain http.
  COOKIE_SECURE: 'false',
});

require(path.join(API, 'dist/index.js'));
