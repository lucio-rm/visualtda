import fs from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

const resolvedExecutablePath =
  process.env.CHROMIUM_PATH ||
  (!process.env.CI && fs.existsSync('/snap/bin/chromium') ? '/snap/bin/chromium' : undefined);

const webServerHost = process.env.PLAYWRIGHT_HOST || '127.0.0.1';
const webServerPort = Number(process.env.PLAYWRIGHT_PORT || '4173');
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://${webServerHost}:${webServerPort}`;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: {
      ...(resolvedExecutablePath ? { executablePath: resolvedExecutablePath } : {}),
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    }
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }
    },
    {
      name: 'chromium-tablet',
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } }
    },
    {
      name: 'chromium-mobile',
      use: { ...devices['Pixel 5'], viewport: { width: 390, height: 844 } }
    }
  ],
  ...(process.env.PLAYWRIGHT_SKIP_WEBSERVER === 'true'
    ? {}
    : {
        webServer: {
          command: `npm run preview -- --host ${webServerHost} --port ${webServerPort} --strictPort`,
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 30000
        }
      })
});
