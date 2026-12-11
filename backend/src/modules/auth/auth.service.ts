import type { ActiveRole } from "../../generated/prisma/enums.js";
import {
  AppError,
  EmailTakenError,
  InvalidCredentialsError,
  InvalidTokenError,
  RoleNotAllowedError,
  TokenExpiredError,
} from "../../lib/errors.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { uniqueSlug } from "../../lib/slug.js";
import { hashToken } from "../../lib/tokens.js";
import { issuePasswordResetEmail, issueVerificationEmail } from "./email-tokens.js";
import { serializeUser, userInclude } from "./serialization.js";

type RegisterInput = {
  role: "seeker" | "employer" | "admin";
  email: string;
  password: string;
  fullName?: string | undefined;
  name?: string | undefined;
  businessName?: string | undefined;
  phone?: string | undefined;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id }, include: userInclude });
}

export async function registerUser(input: RegisterInput) {
  const email = normalizeEmail(input.email);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new EmailTakenError();
  }

  const passwordHash = await hashPassword(input.password);
  const fullName = input.fullName ?? input.name ?? email.split("@")[0] ?? "New member";

  const user =
    input.role === "employer"
      ? await prisma.user.create({
          data: {
            email,
            passwordHash,
            activeRole: "EMPLOYER",
            roles: { create: { role: "EMPLOYER" } },
            ownedEmployers: {
              create: {
                slug: uniqueSlug(input.businessName ?? fullName),
                name: input.businessName ?? fullName,
                email,
                phone: input.phone ?? null,
              },
            },
          },
          include: userInclude,
        })
      : await prisma.user.create({
          data: {
            email,
            passwordHash,
            activeRole: "SEEKER",
            roles: { create: { role: "SEEKER" } },
            seekerProfile: {
              create: { fullName, phone: input.phone ?? null },
            },
          },
          include: userInclude,
        });

  await issueVerificationEmail(user);
  return serializeUser(user);
}

export async function signInUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: normalizeEmail(input.email) },
    include: userInclude,
  });
  if (!user || user.disabledAt !== null) {
    throw new InvalidCredentialsError();
  }
  if (!(await verifyPassword(user.passwordHash, input.password))) {
    throw new InvalidCredentialsError();
  }
  return user;
}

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

export async function requestPasswordReset(input: { email: string }) {
  const user = await prisma.user.findUnique({ where: { email: normalizeEmail(input.email) } });
  if (user && user.disabledAt === null) {
    await issuePasswordResetEmail(user);
  }
}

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
    await tx.session.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });
}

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

export async function switchActiveRole(input: {
  userId: string;
  sessionId: string;
  role: "seeker" | "employer" | "admin";
}) {
  const user = await prisma.user.findUnique({ where: { id: input.userId }, include: userInclude });
  if (!user) {
    throw new InvalidCredentialsError();
  }
  if (!user.roles.some((entry) => entry.role.toLowerCase() === input.role)) {
    throw new RoleNotAllowedError("You do not have that role on this account.");
  }
  const activeRole = input.role.toUpperCase() as ActiveRole;
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { activeRole } }),
    prisma.session.update({ where: { id: input.sessionId }, data: { activeRole } }),
  ]);
  const updated = await getUserById(user.id);
  if (!updated) {
    throw new InvalidCredentialsError();
  }
  return updated;
}

export async function addUserRole(input: {
  userId: string;
  role: "seeker" | "employer";
  fullName?: string | undefined;
  businessName?: string | undefined;
}) {
  const user = await prisma.user.findUnique({ where: { id: input.userId }, include: userInclude });
  if (!user) {
    throw new InvalidCredentialsError();
  }
  if (user.roles.some((entry) => entry.role.toLowerCase() === input.role)) {
    return;
  }

  const role = input.role.toUpperCase() as "SEEKER" | "EMPLOYER";
  await prisma.userRole.create({ data: { userId: user.id, role } });

  if (input.role === "seeker" && !user.seekerProfile) {
    const fullName = input.fullName ?? user.email.split("@")[0] ?? "New member";
    await prisma.seekerProfile.create({ data: { userId: user.id, fullName } });
  }
  if (input.role === "employer" && user.ownedEmployers.length === 0) {
    const name = input.businessName ?? `${user.email.split("@")[0] ?? "New"} business`;
    await prisma.employer.create({
      data: {
        slug: uniqueSlug(name),
        ownerUserId: user.id,
        name,
        email: user.email,
        verificationStatus: "NOT_SUBMITTED",
      },
    });
  }
}
