const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45000,
  expect: { timeout: 15000 },
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:8399',
    ...devices['Desktop Firefox'],
    headless: true,
  },
  webServer: {
    command: 'python3 -m http.server 8399 --bind 127.0.0.1',
    url: 'http://127.0.0.1:8399/index.html',
    reuseExistingServer: true,
    timeout: 120000,
  },
});
