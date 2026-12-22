import {
  AppError,
  InvalidCredentialsError,
  InvalidTokenError,
  TokenExpiredError,
} from "../../lib/errors.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { hashToken } from "../../lib/tokens.js";

/** Confirms a password-reset token, sets the new password and revokes other sessions. */
export async function confirmPasswordReset(input: { token: string; newPassword: string }) {
  const record = await prisma.emailToken.findUnique({
    where: { tokenHash: hashToken(input.token) },
  });
  if (!record || record.type !== "RESET_PASSWORD" || record.usedAt !== null) {
    throw new InvalidTokenError();
  }
  if (record.expiresAt <= new Date()) {
    throw new TokenExpiredError();
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.emailToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) {
      throw new InvalidTokenError();
    }
    await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
    // The reset link proved the person owns this address, so it also verifies it.
    await tx.user.updateMany({
      where: { id: record.userId, emailVerifiedAt: null },
      data: { emailVerifiedAt: new Date() },
    });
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
    throw new InvalidCredentialsError();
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
