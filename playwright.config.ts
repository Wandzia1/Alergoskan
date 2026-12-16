import { defineConfig, devices } from '@playwright/test';

/**
 * Testy end-to-end uruchamiane na wersji web aplikacji w emulacji iPhone'a.
 * Zapytania do Open Food Facts są przechwytywane i zastępowane danymi testowymi.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  reporter: [['list'], ['json', { outputFile: 'reports/e2e-results.json' }]],
  use: {
    ...devices['iPhone 13'],
    browserName: 'chromium',
    channel: 'chrome',
    baseURL: 'http://localhost:8081',
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
  },
  webServer: {
    command: 'node scripts/serve.mjs dist 8081',
    url: 'http://localhost:8081',
    reuseExistingServer: true,
  },
});
