import { defineConfig, devices } from '@playwright/test';

// Other ports than `npm run dev`, so both can run at the same time.
const API_PORT = '5051';
const WEB_PORT = '4173';
const WEB_URL = `http://localhost:${WEB_PORT}`;

const env = {
  E2E_API_PORT: API_PORT,
  E2E_WEB_PORT: WEB_PORT,
  E2E_WEB_URL: WEB_URL,
};

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  // A committed test.only would skip all the others.
  forbidOnly: isCI,
  // A test that passes only on the retry is reported as flaky: fix it.
  retries: isCI ? 1 : 0,
  timeout: 60_000,
  // The test database is far away, so answers can take a moment.
  expect: { timeout: 15_000 },
  reporter: isCI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',

  use: {
    baseURL: WEB_URL,
    locale: 'en-US',
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },

  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],

  webServer: [
    {
      command: 'node servers/api.cjs',
      url: `http://localhost:${API_PORT}/`,
      env,
    },
    {
      command: 'npx vite preview --config servers/web.config.mjs',
      url: WEB_URL,
      env,
    },
  ],
});
