import { NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { fileStorage } from "../../lib/storage.js";
import { MAX_EDUCATION_ENTRIES, type EducationEntryInput } from "./education.schemas.js";
import {
  educationInclude,
  educationOrder,
  fromMonth,
  serializeEducationEntry,
} from "./education.serializer.js";

/** Finds the signed-in user's seeker profile id, or 404s. */
async function profileIdFor(userId: string): Promise<string> {
  const profile = await prisma.seekerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!profile) {
    throw new NotFoundError("Seeker profile not found.");
  }
  return profile.id;
}

/** Maps validated input onto the database columns. */
function entryData(input: EducationEntryInput) {
  return {
    institution: input.institution,
    qualification: input.qualification,
    location: input.location,
    startDate: fromMonth(input.startMonth),
    endDate: input.isCurrent || !input.endMonth ? null : fromMonth(input.endMonth),
    isCurrent: input.isCurrent,
    details: input.details || null,
  };
}

/** Lists the user's education entries, most recent first, with their documents. */
export async function listEducation(userId: string) {
  const seekerProfileId = await profileIdFor(userId);
  const entries = await prisma.educationEntry.findMany({
    where: { seekerProfileId },
    include: educationInclude,
    orderBy: educationOrder,
  });
  return { items: entries.map((entry) => serializeEducationEntry(entry, (document) => document)) };
}

/** Adds an education entry, up to the limit. */
export async function addEducation(userId: string, input: EducationEntryInput) {
  const seekerProfileId = await profileIdFor(userId);
  const count = await prisma.educationEntry.count({ where: { seekerProfileId } });
  if (count >= MAX_EDUCATION_ENTRIES) {
    throw new ValidationError("Too many education entries.", {
      education: [`You can add up to ${MAX_EDUCATION_ENTRIES} entries.`],
    });
  }
  const entry = await prisma.educationEntry.create({
    data: { seekerProfileId, ...entryData(input) },
    include: educationInclude,
  });
  return serializeEducationEntry(entry, (document) => document);
}

/** Loads one entry that belongs to the user, or 404s. */
export async function requireOwnEducation(userId: string, entryId: string) {
  const seekerProfileId = await profileIdFor(userId);
  const entry = await prisma.educationEntry.findFirst({
    where: { id: entryId, seekerProfileId },
    include: { documents: { select: { id: true, storageKey: true } } },
  });
  if (!entry) {
    throw new NotFoundError("Education entry not found.");
  }
  return entry;
}

/** Replaces an entry's details. */
export async function updateEducation(userId: string, entryId: string, input: EducationEntryInput) {
  await requireOwnEducation(userId, entryId);
  const entry = await prisma.educationEntry.update({
    where: { id: entryId },
    data: entryData(input),
    include: educationInclude,
  });
  return serializeEducationEntry(entry, (document) => document);
}

/** Deletes an entry together with its supporting documents and their stored files. */
export async function removeEducation(userId: string, entryId: string): Promise<void> {
  const entry = await requireOwnEducation(userId, entryId);
  await prisma.$transaction([
    prisma.document.deleteMany({ where: { educationEntryId: entryId } }),
    prisma.educationEntry.delete({ where: { id: entryId } }),
  ]);
  await Promise.all(
    entry.documents
      .filter((document) => document.storageKey)
      .map((document) =>
        fileStorage.deleteFile(document.storageKey as string).catch(() => {
          // Best effort: the database rows are already gone.
        }),
      ),
  );
}
