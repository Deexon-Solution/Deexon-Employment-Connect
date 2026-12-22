import type { Prisma } from "../../generated/prisma/client.js";
import { ConflictError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { educationInclude, educationOrder } from "../education/education.serializer.js";
import { experienceInclude, experienceOrder } from "../experience/experience.serializer.js";
import { resolveSkillIds } from "../vacancy/vacancy.repository.js";
import type { SeekerProfilePatch } from "./seeker.schemas.js";
import {
  buildCompleteness,
  serializeSeekerProfile,
  type ProfileCompleteness,
  type SeekerProfileOutput,
} from "./seeker.serializers.js";

const profileInclude = {
  seekerProfile: {
    include: {
      skills: { include: { skill: true } },
      educationHistory: { include: educationInclude, orderBy: educationOrder },
      experienceHistory: { include: experienceInclude, orderBy: experienceOrder },
    },
  },
  documents: {
    // Files attached to an education or experience entry come back inside that entry.
    where: { educationEntryId: null, experienceEntryId: null },
    orderBy: { createdAt: "desc" as const },
    select: { id: true, name: true, type: true, size: true, status: true },
  },
} satisfies Prisma.UserInclude;

/** Loads the signed-in user's seeker profile, or 404s when it is missing. */
export async function getSeekerProfile(userId: string): Promise<SeekerProfileOutput> {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: profileInclude });
  if (!user?.seekerProfile) {
    throw new NotFoundError("Seeker profile not found.");
  }
  return serializeSeekerProfile(user);
}

/** Returns the completeness score and gaps for the signed-in seeker. */
export async function getProfileCompleteness(userId: string): Promise<ProfileCompleteness> {
  return buildCompleteness(await getSeekerProfile(userId));
}

/** Maps the allowed patch fields onto Prisma columns, skipping undefined keys. */
function profileData(patch: SeekerProfilePatch): Prisma.SeekerProfileUpdateManyMutationInput {
  const data: Prisma.SeekerProfileUpdateManyMutationInput = {};
  if (patch.fullName !== undefined) data.fullName = patch.fullName;
  if (patch.phone !== undefined) data.phone = patch.phone;
  if (patch.location !== undefined) data.location = patch.location;
  if (patch.needsAccommodation !== undefined) data.needsAccommodation = patch.needsAccommodation;
  if (patch.accommodationSharing !== undefined) {
    data.accommodationSharing = patch.accommodationSharing;
  }
  if (patch.maxDistanceKind !== undefined) data.maxDistanceKind = patch.maxDistanceKind;
  if (patch.maxDistanceKm !== undefined) data.maxDistanceKm = patch.maxDistanceKm;
  if (patch.availableFrom !== undefined) {
    data.availableFrom = patch.availableFrom
      ? new Date(`${patch.availableFrom}T00:00:00.000Z`)
      : null;
  }
  if (patch.education !== undefined) data.education = patch.education;
  if (patch.experience !== undefined) data.experience = patch.experience;
  if (patch.preferredCategories !== undefined) {
    data.preferredCategories = patch.preferredCategories;
  }
  return data;
}

/**
 * Applies a partial profile update and replaces skills when supplied.
 * Uses `version` for optimistic concurrency; 409s with the current profile on a stale write.
 * @throws ConflictError when the submitted version is stale.
 */
export async function updateSeekerProfile(
  userId: string,
  patch: SeekerProfilePatch,
): Promise<SeekerProfileOutput> {
  const current = await getSeekerProfile(userId);
  if (patch.version !== undefined && patch.version !== current.version) {
    throw new ConflictError("The profile changed since you loaded it.", { profile: current });
  }
  const skillIds = patch.skills === undefined ? null : await resolveSkillIds(patch.skills);
  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.seekerProfile.updateMany({
      where: { userId, version: current.version },
      data: { ...profileData(patch), version: { increment: 1 } },
    });
    if (result.count === 0) {
      return false;
    }
    if (skillIds) {
      await tx.seekerSkill.deleteMany({ where: { seekerProfile: { userId } } });
      if (skillIds.length > 0) {
        await tx.seekerSkill.createMany({
          data: skillIds.map((skillId) => ({ seekerProfileId: current.id, skillId })),
        });
      }
    }
    return true;
  });
  if (!updated) {
    const latest = await getSeekerProfile(userId);
    throw new ConflictError("The profile changed since you loaded it.", { profile: latest });
  }
  return getSeekerProfile(userId);
}
