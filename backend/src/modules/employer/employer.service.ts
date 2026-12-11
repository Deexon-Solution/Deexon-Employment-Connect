import { ConflictError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import {
  createEmployerForUser,
  findEmployerForUser,
  requireEmployerForUser,
} from "./employer-context.js";
import { deleteEmployerDocument, listEmployerDocuments } from "./employer-documents.service.js";
import type { BusinessSetupBody } from "./employer.schemas.js";
import { serializeEmployerProfile, type EmployerProfileOutput } from "./employer.serializers.js";

const REQUIRED_PROFILE_FIELDS = [
  ["name", "business name"],
  ["industry", "industry"],
  ["description", "description"],
  ["address", "business address"],
  ["location", "city"],
  ["state", "state"],
  ["contactPerson", "contact name"],
  ["phone", "contact phone"],
  ["email", "contact email"],
] as const;

/**
 * Returns the signed-in user's employer profile, or null when the account holds the employer role
 * but has not created a business row yet. Returning null lets the client show a prefilled form.
 */
export async function getMyEmployer(userId: string): Promise<EmployerProfileOutput | null> {
  const employer = await findEmployerForUser(userId);
  if (!employer) {
    return null;
  }
  return serializeEmployerProfile(employer, await listEmployerDocuments(userId));
}

/**
 * Creates or updates the employer profile from the business setup form. Renaming a verified
 * business returns it to `PENDING` because the legal name is part of what was verified.
 */
export async function updateMyEmployer(
  userId: string,
  input: BusinessSetupBody,
): Promise<EmployerProfileOutput> {
  const fields = {
    name: input.businessName,
    registrationNumber: input.registrationNumber ?? null,
    industry: input.industry,
    description: input.description,
    address: input.address,
    location: input.city,
    state: input.state,
    contactPerson: input.contactName,
    phone: input.contactPhone,
    email: input.contactEmail,
    website: input.website ?? null,
  };

  const existing = await findEmployerForUser(userId);
  if (!existing) {
    const created = await createEmployerForUser(userId, input.businessName);
    const filled = await prisma.employer.update({ where: { id: created.id }, data: fields });
    return serializeEmployerProfile(filled, []);
  }

  const isRenamed =
    existing.verificationStatus === "VERIFIED" && existing.name !== input.businessName;
  const updated = await prisma.employer.update({
    where: { id: existing.id },
    data: {
      ...fields,
      ...(isRenamed
        ? { verificationStatus: "PENDING" as const, verificationNote: null, verifiedAt: null }
        : {}),
    },
  });
  return serializeEmployerProfile(updated, await listEmployerDocuments(userId));
}

/** Removes a verification document and returns the refreshed employer profile. */
export async function removeEmployerDocument(
  userId: string,
  documentId: string,
): Promise<EmployerProfileOutput> {
  const employer = await requireEmployerForUser(userId);
  const documents = await deleteEmployerDocument(userId, documentId);
  return serializeEmployerProfile(employer, documents);
}

/**
 * Moves a complete business profile to `PENDING` for admin review. Only unsubmitted or
 * change-requested profiles can be submitted, and at least one usable document is required.
 * @throws ConflictError when the profile is already under review or verified.
 * @throws ValidationError when required details or documents are missing.
 */
export async function submitVerification(userId: string): Promise<EmployerProfileOutput> {
  const employer = await requireEmployerForUser(userId);
  if (
    employer.verificationStatus !== "NOT_SUBMITTED" &&
    employer.verificationStatus !== "CHANGES_REQUESTED"
  ) {
    throw new ConflictError("This business cannot be submitted for verification right now.");
  }

  const missing = REQUIRED_PROFILE_FIELDS.filter(([field]) => {
    const value = employer[field];
    return value === null || value === undefined || value === "";
  }).map(([, label]) => label);
  if (missing.length > 0) {
    throw new ValidationError("Complete your business details before submitting.", {
      business: [`Add: ${missing.join(", ")}.`],
    });
  }

  const documents = await listEmployerDocuments(userId);
  if (!documents.some((document) => document.status !== "REJECTED")) {
    throw new ValidationError("Add at least one verification document.", {
      documents: ["Upload at least one verification document."],
    });
  }

  const updated = await prisma.employer.update({
    where: { id: employer.id },
    data: { verificationStatus: "PENDING", verificationNote: null, verifiedAt: null },
  });
  return serializeEmployerProfile(updated, documents);
}
