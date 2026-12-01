import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// We REUSE the Vite React plugin here. Without it, JSX in component tests is
// not transformed and the tests fail to compile.
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
