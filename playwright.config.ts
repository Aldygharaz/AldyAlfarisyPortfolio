import os from 'node:os';
import { defineConfig, devices } from '@playwright/test';

// Di PC kerja: separuh dari bawaan Playwright, dengan prioritas rendah (Chrome ikut), supaya PC tidak lag.
if (!process.env.CI) {
  try {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {}
}

const PORT = 4173;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI ? undefined : Math.max(1, Math.floor(os.cpus().length / 4)),
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off' },
  webServer: {
    command: `npx serve out -l ${PORT} --no-port-switching`,
    port: PORT,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
});
