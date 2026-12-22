import { NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { fileStorage } from "../../lib/storage.js";
import { fromMonth } from "../education/education.serializer.js";
import { MAX_EXPERIENCE_ENTRIES, type ExperienceEntryInput } from "./experience.schemas.js";
import {
  experienceInclude,
  experienceOrder,
  serializeExperienceEntry,
} from "./experience.serializer.js";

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
function entryData(input: ExperienceEntryInput) {
  return {
    title: input.title,
    organisation: input.organisation,
    field: input.field || null,
    startDate: input.startMonth ? fromMonth(input.startMonth) : null,
    endDate: input.isCurrent || !input.endMonth ? null : fromMonth(input.endMonth),
    isCurrent: input.isCurrent,
    description: input.description,
  };
}

/** Lists the user's experience entries, most recent first, with their documents. */
export async function listExperience(userId: string) {
  const seekerProfileId = await profileIdFor(userId);
  const entries = await prisma.experienceEntry.findMany({
    where: { seekerProfileId },
    include: experienceInclude,
    orderBy: experienceOrder,
  });
  return { items: entries.map((entry) => serializeExperienceEntry(entry, (document) => document)) };
}

/** Adds an experience entry, up to the limit. */
export async function addExperience(userId: string, input: ExperienceEntryInput) {
  const seekerProfileId = await profileIdFor(userId);
  const count = await prisma.experienceEntry.count({ where: { seekerProfileId } });
  if (count >= MAX_EXPERIENCE_ENTRIES) {
    throw new ValidationError("Too many experience entries.", {
      experience: [`You can add up to ${MAX_EXPERIENCE_ENTRIES} entries.`],
    });
  }
  const entry = await prisma.experienceEntry.create({
    data: { seekerProfileId, ...entryData(input) },
    include: experienceInclude,
  });
  return serializeExperienceEntry(entry, (document) => document);
}

/** Loads one entry that belongs to the user, or 404s. */
export async function requireOwnExperience(userId: string, entryId: string) {
  const seekerProfileId = await profileIdFor(userId);
  const entry = await prisma.experienceEntry.findFirst({
    where: { id: entryId, seekerProfileId },
    include: { documents: { select: { id: true, storageKey: true } } },
  });
  if (!entry) {
    throw new NotFoundError("Experience entry not found.");
  }
  return entry;
}

/** Replaces an entry's details. */
export async function updateExperience(
  userId: string,
  entryId: string,
  input: ExperienceEntryInput,
) {
  await requireOwnExperience(userId, entryId);
  const entry = await prisma.experienceEntry.update({
    where: { id: entryId },
    data: entryData(input),
    include: experienceInclude,
  });
  return serializeExperienceEntry(entry, (document) => document);
}

/** Deletes an entry together with its supporting documents and their stored files. */
export async function removeExperience(userId: string, entryId: string): Promise<void> {
  const entry = await requireOwnExperience(userId, entryId);
  await prisma.$transaction([
    prisma.document.deleteMany({ where: { experienceEntryId: entryId } }),
    prisma.experienceEntry.delete({ where: { id: entryId } }),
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
