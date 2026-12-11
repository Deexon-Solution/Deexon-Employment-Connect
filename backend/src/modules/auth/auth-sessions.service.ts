import type { ActiveRole, Role } from "../../generated/prisma/enums.js";
import { InvalidCredentialsError, RoleNotAllowedError } from "../../lib/errors.js";
import { verifyPassword } from "../../lib/password.js";
import { uniqueSlug } from "../../lib/slug.js";
import { prisma } from "../../lib/prisma.js";
import { userInclude } from "./serialization.js";

/** Finds a user by id with the default relations included. */
export async function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id }, include: userInclude });
}

/** Signs the user in after verifying email and password. */
export async function signInUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.trim().toLowerCase() },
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

/** Switches the active role on the user and their session. */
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

/** Adds a role membership to the user, creating a profile or employer row when needed. */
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

  const role = input.role.toUpperCase() as Role;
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
