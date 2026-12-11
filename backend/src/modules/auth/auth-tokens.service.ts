import { AppError } from "../../lib/errors.js";
import { hashPassword } from "../../lib/password.js";
import { verifyPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { hashToken } from "../../lib/tokens.js";
import { getUserById } from "./auth-sessions.service.js";
import { issuePasswordResetEmail, issueVerificationEmail } from "./email-tokens.js";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Sends a fresh verification email to the user (by id or email) when one exists. */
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
    throw new AppError({
      status: 400,
      code: "INVALID_TOKEN",
      message: "This link is invalid or has already been used.",
    });
  }
  if (record.expiresAt <= new Date()) {
    throw new AppError({
      status: 410,
      code: "TOKEN_EXPIRED",
      message: "This link has expired. Request a new one.",
    });
  }

  await prisma.$transaction(async (tx) => {
    const claimed = await tx.emailToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new AppError({
        status: 400,
        code: "INVALID_TOKEN",
        message: "This link is invalid or has already been used.",
      });
    }
    await tx.user.updateMany({
      where: { id: record.userId, emailVerifiedAt: null },
      data: { emailVerifiedAt: new Date() },
    });
  });

  const user = await getUserById(record.userId);
  if (!user) {
    throw new AppError({
      status: 400,
      code: "INVALID_TOKEN",
      message: "This link is invalid or has already been used.",
    });
  }
  return user;
}

/** Confirms a password-reset token, sets the new password and revokes other sessions. */
export async function confirmPasswordReset(input: { token: string; newPassword: string }) {
  const record = await prisma.emailToken.findUnique({
    where: { tokenHash: hashToken(input.token) },
  });
  if (!record || record.type !== "RESET_PASSWORD" || record.usedAt !== null) {
    throw new AppError({
      status: 400,
      code: "INVALID_TOKEN",
      message: "This link is invalid or has already been used.",
    });
  }
  if (record.expiresAt <= new Date()) {
    throw new AppError({
      status: 410,
      code: "TOKEN_EXPIRED",
      message: "This link has expired. Request a new one.",
    });
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.emailToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new AppError({
        status: 400,
        code: "INVALID_TOKEN",
        message: "This link is invalid or has already been used.",
      });
    }
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
    await tx.session.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });
}

/** Changes the password for a signed-in user and revokes their other sessions. */
export async function changeUserPassword(input: {
  userId: string;
  currentSessionId: string;
  currentPassword: string;
  newPassword: string;
}) {
  const user = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!user) {
    throw new AppError({
      status: 401,
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect.",
    });
  }
  if (!(await verifyPassword(user.passwordHash, input.currentPassword))) {
    throw new AppError({
      status: 400,
      code: "INVALID_PASSWORD",
      message: "Your current password is incorrect.",
    });
  }
  const passwordHash = await hashPassword(input.newPassword);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    prisma.session.updateMany({
      where: { userId: user.id, revokedAt: null, id: { not: input.currentSessionId } },
      data: { revokedAt: new Date() },
    }),
  ]);
}
