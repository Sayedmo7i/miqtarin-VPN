import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${port}`;
const apiPort = Number(process.env.PLAYWRIGHT_API_PORT ?? 4010);
const apiOrigin = `http://127.0.0.1:${apiPort}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_SKIP_WEBSERVER
    ? undefined
    : [
        {
          command: "node tests/e2e/mock-public-api.mjs",
          url: `${apiOrigin}/health`,
          reuseExistingServer: !process.env.CI,
          timeout: 30_000,
          env: {
            ...(process.env as Record<string, string>),
            MOCK_API_PORT: String(apiPort),
          },
        },
        {
          command: `NODE_ENV=development npm run dev -- --port ${port}`,
          url: `${baseURL}/api/health`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
          env: {
            ...(process.env as Record<string, string>),
            API_BASE_URL: apiOrigin,
            NODE_ENV: "development",
          },
        },
      ],
});
