import { execSync } from "node:child_process";
import process from "node:process";

export default function globalSetup() {
  try {
    process.loadEnvFile();
  } catch {
    // Tests can run on hosts that provide the database URL directly.
  }

  const databaseUrl = process.env.DATABASE_URL;
  const testDatabaseUrl = process.env.TEST_DATABASE_URL;

  if (!testDatabaseUrl) {
    throw new Error(
      "TEST_DATABASE_URL is required to run tests. Add a separate test database to backend/.env.",
    );
  }
  if (testDatabaseUrl === databaseUrl) {
    throw new Error("TEST_DATABASE_URL must point to a separate database from DATABASE_URL.");
  }

  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
  });
}
