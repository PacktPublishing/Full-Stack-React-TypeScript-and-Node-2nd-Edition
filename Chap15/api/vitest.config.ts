import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => ({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "**/__tests__/**/*.test.ts"],
    // Load variables from .env so modules that read secrets at import time work.
    env: loadEnv(mode, process.cwd(), ""),
  },
}));
