import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/global-setup.ts"],
    setupFiles: ["tests/setup.ts"],
    fileParallelism: false,
    clearMocks: true,
    restoreMocks: true,
    env: {
      NODE_ENV: "test",
      PORT: "4000",
      FRONTEND_ORIGIN: "http://localhost:3000",
      SESSION_SECRET: "test-session-secret-at-least-32-characters",
    },
  },
});
