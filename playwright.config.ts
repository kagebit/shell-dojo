import { defineConfig } from '@playwright/test';

// The purple belt keeps its colour (its name in the curriculum): e2e/brand.spec.ts skips the belt swatches.
process.env.BRAND_SKIP ??= '.belt-dot, .belt-bar li, .swatch';

// Uses Debian's chromium package (apt), not a browser downloaded by Playwright.
// The site must be built first (npm run v86 && npm run build): the e2e boots the real guest image.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  timeout: 240_000,
  use: {
    baseURL: 'http://127.0.0.1:4331',
    launchOptions: { executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium' },
    trace: 'off',
  },
  webServer: {
    command: 'npx astro preview --host 127.0.0.1 --port 4331',
    url: 'http://127.0.0.1:4331',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
