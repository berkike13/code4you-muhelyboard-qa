'use strict';
const { defineConfig, devices } = require('@playwright/test');
// FONTOS: csak az izolált tesztadatbázis lehet célpont.
process.env.APP_ENV = 'test';
process.env.DB_NAME = 'muhelyboard_test';
module.exports = defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.e2e.spec.js',
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  timeout: 30000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', {open:'never', outputFolder:'test-results/e2e-report'}]],
  outputDir: 'test-results/e2e-artifacts',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4174',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'node backend/server.js',
    url: 'http://127.0.0.1:4174/api/health',
    env: {APP_ENV:'test', DB_NAME:'muhelyboard_test', PORT:'4174'},
    reuseExistingServer: false,
    timeout: 25000
  }
});
