import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/backend/**/*.test.ts"],
    environment: "node",
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
    reporters: ["default", "json"],
    outputFile: { json: "test-results/backend-results.json" },
  },
});
