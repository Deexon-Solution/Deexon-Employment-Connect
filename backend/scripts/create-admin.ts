/**
 * Creates (or resets) a real admin account on whichever database DATABASE_URL points to.
 * Run from the backend folder:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-strong-password' npm run admin:create
 * Never use the demo seed on a live database; use this instead.
 */
import process from "node:process";

import { ActiveRole, Role } from "../src/generated/prisma/client.js";
import { hashPassword } from "../src/lib/password.js";
import { prisma } from "../src/lib/prisma.js";
import { password as passwordRule } from "../src/modules/auth/auth.schemas.js";

/** Shortest password accepted for an admin account. */
const MIN_ADMIN_PASSWORD = 12;

/** Reads and checks the email and password given on the command line. */
function readInput(): { email: string; password: string } {
  const email = process.env["ADMIN_EMAIL"]?.trim().toLowerCase() ?? "";
  const password = process.env["ADMIN_PASSWORD"] ?? "";
  if (!email.includes("@")) {
    throw new Error("Set ADMIN_EMAIL to the admin's email address.");
  }
  const checked = passwordRule.safeParse(password);
  if (!checked.success || password.length < MIN_ADMIN_PASSWORD) {
    throw new Error(
      `ADMIN_PASSWORD must be at least ${MIN_ADMIN_PASSWORD} characters and follow the sign-up rules.`,
    );
  }
  return { email, password };
}

/** Creates the admin, or gives an existing account admin access and the new password. */
async function main(): Promise<void> {
  const { email, password } = readInput();
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash, emailVerifiedAt: new Date(), activeRole: ActiveRole.ADMIN },
    update: { passwordHash, activeRole: ActiveRole.ADMIN, disabledAt: null },
  });
  const hasAdmin = await prisma.userRole.findFirst({
    where: { userId: user.id, role: Role.ADMIN },
  });
  if (!hasAdmin) {
    await prisma.userRole.create({ data: { userId: user.id, role: Role.ADMIN } });
  }
  await prisma.session.updateMany({
    where: { userId: user.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  console.log(`Admin ready: ${email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
