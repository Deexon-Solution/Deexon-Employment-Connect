import { EmailTakenError } from "../../lib/errors.js";
import { hashPassword } from "../../lib/password.js";
import { prisma } from "../../lib/prisma.js";
import { uniqueSlug } from "../../lib/slug.js";
import { issueVerificationEmail } from "./email-tokens.js";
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

/** Normalizes an email address before storage or lookup. */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Registers a new user, issues a verification email and returns the serialized user. */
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
