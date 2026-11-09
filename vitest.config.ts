import { defineConfig } from "vitest/config";

// jsdom rather than node: the units here are components, and the
// accessibility assertions run the real axe engine against rendered DOM.
export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    testTimeout: 15_000,
    include: ["src/**/*.test.{ts,tsx}", "themes/**/*.test.ts", "test/**/*.test.{ts,tsx}"],
  },
});
