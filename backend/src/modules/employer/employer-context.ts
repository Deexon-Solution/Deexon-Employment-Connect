import type { Employer } from "../../generated/prisma/client.js";
import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

/** Converts a business name into a lowercase slug base. */
function slugifyEmployer(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
  return slug || "employer";
}

/** Adds a numeric suffix until the employer slug is unused. */
async function uniqueEmployerSlug(name: string): Promise<string> {
  const base = slugifyEmployer(name);
  let slug = base;
  let counter = 1;
  while (await prisma.employer.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

/**
 * Finds the employer profile owned by a user. Returns null for users who hold the employer role
 * but have not created a business row yet, so the profile screen can still prefill a blank form.
 */
export async function findEmployerForUser(userId: string): Promise<Employer | null> {
  return prisma.employer.findFirst({
    where: { ownerUserId: userId },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Finds the employer profile owned by a user, throwing a 404 when none exists.
 * @throws NotFoundError when the account has no employer row.
 */
export async function requireEmployerForUser(userId: string): Promise<Employer> {
  const employer = await findEmployerForUser(userId);
  if (!employer) {
    throw new NotFoundError("No employer profile found for this account.");
  }
  return employer;
}

/** Creates the first employer row for a user, generating a unique readable slug. */
export async function createEmployerForUser(userId: string, name: string): Promise<Employer> {
  return prisma.employer.create({
    data: {
      ownerUserId: userId,
      name,
      slug: await uniqueEmployerSlug(name),
      verificationStatus: "NOT_SUBMITTED",
    },
  });
}
