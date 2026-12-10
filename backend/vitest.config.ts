import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
    env: {
      NODE_ENV: "test",
      PORT: "4000",
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/dxconnect_test",
      FRONTEND_ORIGIN: "http://localhost:3000",
      SESSION_SECRET: "test-session-secret-at-least-32-characters",
    },
  },
});
