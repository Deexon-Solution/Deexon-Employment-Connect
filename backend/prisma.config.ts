import process from "node:process";

import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // Prisma commands that do not touch the database can run without a .env file.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
