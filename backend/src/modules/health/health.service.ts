import { logger } from "../../lib/logger.js";
import { prisma } from "../../lib/prisma.js";

/** Returns true when a trivial database query succeeds. */
export async function isDatabaseHealthy(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.warn({ err: error }, "database health check failed");
    return false;
  }
}
