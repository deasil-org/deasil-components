import { defineConfig } from "@playwright/test";

const PORT = 6107;

// The suite runs against the static Storybook build: `pnpm build-storybook` first.
export default defineConfig({
  testDir: "test/mobile",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  workers: process.env.CI ? 2 : "75%",
  reporter: process.env.CI ? "dot" : "line",
  timeout: 30_000,
  outputDir: "test-results",
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  webServer: {
    command: "node test/mobile/serve.mjs",
    url: `http://127.0.0.1:${PORT}/index.json`,
    reuseExistingServer: !process.env.CI,
  },
});
