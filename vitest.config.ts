import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Engine, strategy and sim tests run in Node (default).
// UI tests opt into jsdom with a per-file docblock at the top of the test file:
//   // @vitest-environment jsdom
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}", "tests/unit/**/*.test.{ts,tsx}"],
    exclude: ["node_modules", "dist", "tests/e2e/**"],
    passWithNoTests: true,
  },
});
