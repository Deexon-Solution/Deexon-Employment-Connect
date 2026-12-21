import process from "node:process";

import { z } from "zod";

try {
  process.loadEnvFile();
} catch {
  // The host may provide variables without a .env file; Zod validates them below.
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().max(65535).default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required."),
  TEST_DATABASE_URL: z.string().min(1).optional(),
  FRONTEND_ORIGIN: z.url().default("http://localhost:3000"),
  /** Number of proxies in front of the API (1 on Render), so visitor addresses are read right. */
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters."),
  FILE_SIGNING_SECRET: z.string().min(32).optional(),
  SMTP_URL: z.string().min(1).optional(),
  MAIL_FROM: z.string().min(1).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("\n");
  throw new Error(
    `Invalid environment variables:\n${details}\n` +
      "Copy backend/.env.example to backend/.env and fill in every value.",
  );
}

/** Validated environment values shared by every module. */
export const env = { ...parsed.data, DATABASE_URL: resolveDatabaseUrl(parsed.data) };
export type Env = typeof env;

/** Chooses the test database when running tests and rejects unsafe test configuration. */
function resolveDatabaseUrl(data: z.infer<typeof envSchema>): string {
  if (data.NODE_ENV !== "test") {
    return data.DATABASE_URL;
  }
  if (!data.TEST_DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL is required when NODE_ENV=test. Add it to backend/.env.");
  }
  if (data.TEST_DATABASE_URL === data.DATABASE_URL) {
    throw new Error("TEST_DATABASE_URL must point to a separate database from DATABASE_URL.");
  }
  return data.TEST_DATABASE_URL;
}
