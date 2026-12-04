import { configDefaults, defineConfig } from "vitest/config";

// Playwright owns e2e/; Vitest runs the unit tests.
export default defineConfig({
  test: { exclude: [...configDefaults.exclude, "e2e/**", ".next*/**", ".claude/**"] },
});
