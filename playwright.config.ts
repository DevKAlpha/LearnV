import { defineConfig, devices } from "@playwright/test";

const PORT = 4180;
/** Deployment base ("/LearnV/" on GitHub Pages); tests navigate relative to it. */
const BASE = process.env.E2E_BASE ?? "/";

/** Smoke + accessibility checks against the production build (`pnpm build` first). */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}${BASE}`,
    trace: "retain-on-failure",
    // The offline worker would serve cached shells across tests; only the PWA test allows it.
    serviceWorkers: "block",
  },
  projects: [
    // Smoke, accessibility, flows and the visual net run on desktop Chromium.
    { name: "chromium", testIgnore: /devices\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    // The device matrix (e2e/devices.spec.ts) checks layout, touch targets and overlap per device.
    ...[
      { name: "iphone", use: { ...devices["iPhone 15"] } },
      { name: "iphone-se", use: { ...devices["iPhone SE"] } },
      { name: "iphone-landscape", use: { ...devices["iPhone 15 landscape"] } },
      { name: "pixel", use: { ...devices["Pixel 7"] } },
      { name: "pixel-landscape", use: { ...devices["Pixel 7 landscape"] } },
      { name: "fold", use: { ...devices["Pixel 7"], viewport: { width: 280, height: 653 }, screen: { width: 280, height: 653 } } },
      { name: "ipad", use: { ...devices["iPad Mini"] } },
      { name: "ipad-landscape", use: { ...devices["iPad Mini landscape"] } },
      { name: "desktop-1920", use: { ...devices["Desktop Chrome"], viewport: { width: 1920, height: 1080 } } },
      { name: "desktop-2560", use: { ...devices["Desktop Chrome"], viewport: { width: 2560, height: 1440 } } },
    ].map((project) => ({ ...project, testMatch: /devices\.spec\.ts/ })),
  ],
  webServer: {
    command: `node node_modules/vite/bin/vite.js preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}${BASE}`,
    // Never reuse: a leftover preview with another base path would serve the wrong build.
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
