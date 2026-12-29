import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:4000',
    launchOptions: { executablePath: process.env.CHROME_BIN },
  },
  webServer: {
    command: 'npm run serve:ssr:packages-smoke',
    url: 'http://127.0.0.1:4000',
    timeout: 60_000,
    env: { PORT: '4000' },
  },
});
