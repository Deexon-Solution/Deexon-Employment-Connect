import type { EmailTokenType } from "../../generated/prisma/enums.js";
import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";
import { sendEmail } from "../../lib/mailer.js";
import { createRawToken, hashToken } from "../../lib/tokens.js";

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

/** Persists a hashed email token and returns the raw token for the email link. */
async function createEmailToken(userId: string, type: EmailTokenType): Promise<string> {
  const rawToken = createRawToken();
  await prisma.emailToken.deleteMany({ where: { userId, type } });
  await prisma.emailToken.create({
    data: {
      userId,
      type,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + (type === "VERIFY_EMAIL" ? VERIFY_TTL_MS : RESET_TTL_MS)),
    },
  });
  return rawToken;
}

/** Creates and sends a verification link for the user. */
export async function issueVerificationEmail(user: {
  id: string;
  email: string;
  emailVerifiedAt: Date | null;
}): Promise<void> {
  if (user.emailVerifiedAt) {
    return;
  }
  const token = await createEmailToken(user.id, "VERIFY_EMAIL");
  const link = `${env.FRONTEND_ORIGIN}/verify-email?token=${encodeURIComponent(token)}`;
  await sendEmail({
    to: user.email,
    subject: "Verify your DX Connect email",
    text: `Verify your email address: ${link}\n\nThis link expires in 24 hours.`,
    html: `<p>Verify your email address to finish setting up DX Connect.</p><p><a href="${link}">Verify email</a></p><p>This link expires in 24 hours.</p>`,
  });
}

/** Creates and sends a password-reset link for the user. */
export async function issuePasswordResetEmail(user: { id: string; email: string }): Promise<void> {
  const token = await createEmailToken(user.id, "RESET_PASSWORD");
  const link = `${env.FRONTEND_ORIGIN}/reset-password?token=${encodeURIComponent(token)}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your DX Connect password",
    text: `Reset your password: ${link}\n\nThis link expires in 1 hour. If you did not ask, ignore this email.`,
    html: `<p>Someone asked to reset your DX Connect password.</p><p><a href="${link}">Reset password</a></p><p>This link expires in 1 hour. If you did not ask, ignore this email.</p>`,
  });
}
