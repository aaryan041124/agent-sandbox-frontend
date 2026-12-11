import { defineConfig, devices } from '@playwright/test';

// E2E + accessibility tests run against the production build served with the in-memory mock API.
// Set BASE_URL to test an already-running server instead.
const PORT = 4300;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}`,
    timezoneId: 'UTC',
    locale: 'en-US',
  },
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run build && node e2e/mock-server.mjs dist ${PORT}`,
        port: PORT,
        reuseExistingServer: false,
        timeout: 120_000,
      },
});
