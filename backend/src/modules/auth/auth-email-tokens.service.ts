import { InvalidTokenError, TokenExpiredError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { hashToken } from "../../lib/tokens.js";
import { getUserById } from "./auth-sessions.service.js";
import { issuePasswordResetEmail, issueVerificationEmail } from "./email-tokens.js";

/** Normalizes an email address for exact-match lookups. */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Sends a fresh verification email to the user identified by id or email when one exists. */
export async function resendVerificationEmail(input: { email?: string; userId?: string }) {
  const user = input.userId
    ? await prisma.user.findUnique({ where: { id: input.userId } })
    : input.email
      ? await prisma.user.findUnique({ where: { email: normalizeEmail(input.email) } })
      : null;
  if (user) {
    await issueVerificationEmail(user);
  }
}

/** Creates a password-reset token for the email when the account exists and is not disabled. */
export async function requestPasswordReset(input: { email: string }) {
  const user = await prisma.user.findUnique({ where: { email: normalizeEmail(input.email) } });
  if (user && user.disabledAt === null) {
    await issuePasswordResetEmail(user);
  }
}

/** Confirms an email verification token and marks the user's email as verified. */
export async function confirmEmailVerification(token: string) {
  const record = await prisma.emailToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.type !== "VERIFY_EMAIL" || record.usedAt !== null) {
    throw new InvalidTokenError();
  }
  if (record.expiresAt <= new Date()) {
    throw new TokenExpiredError();
  }

  await prisma.$transaction(async (tx) => {
    const claimed = await tx.emailToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new InvalidTokenError();
    }
    await tx.user.updateMany({
      where: { id: record.userId, emailVerifiedAt: null },
      data: { emailVerifiedAt: new Date() },
    });
  });

  const user = await getUserById(record.userId);
  if (!user) {
    throw new InvalidTokenError();
  }
  return user;
}
