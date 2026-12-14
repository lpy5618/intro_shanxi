import { defineConfig } from "vitest/config";

/**
 * Root Vitest configuration for the Shanxi Heritage Website workspace.
 *
 * - Uses the `jsdom` environment so DOM-dependent component tests (frontend)
 *   run alongside pure-logic tests (shared/backend).
 * - Property-based tests use fast-check with a minimum of 100 iterations,
 *   configured per-test via fc.assert options.
 */
export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./frontend/src/test-setup.ts"],
    include: [
      "shared/src/**/*.{test,spec}.{ts,tsx}",
      "backend/src/**/*.{test,spec}.{ts,tsx}",
      "frontend/src/**/*.{test,spec}.{ts,tsx}",
      "frontend/*.{test,spec}.ts",
    ],
  },
});
