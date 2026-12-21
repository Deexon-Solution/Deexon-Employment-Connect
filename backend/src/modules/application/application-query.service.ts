import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { serializeApplicationForSeeker } from "./application.serializers.js";
import { seekerApplicationInclude, type SeekerApplication } from "./application-types.js";
import { applicationJobInclude } from "./application-vacancy.js";

/** Finds one of the seeker's own applications by id, or 404. */
export async function findSeekerApplication(
  userId: string,
  id: string,
): Promise<SeekerApplication> {
  const application = await prisma.application.findUnique({
    where: { id },
    include: seekerApplicationInclude,
  });
  if (!application || application.seekerId !== userId) {
    throw new NotFoundError("Application not found.");
  }
  return application;
}

/** Lists the signed-in seeker's applications, newest first, with an optional status filter. */
export async function listApplications(
  userId: string,
  input: { status?: ApplicationStatus; limit: number; cursor?: string | null },
) {
  const applications = await prisma.application.findMany({
    where: { seekerId: userId, ...(input.status ? { status: input.status } : {}) },
    include: {
      job: applicationJobInclude,
      events: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  return applications.map((application) =>
    serializeApplicationForSeeker(application as NonNullable<typeof application>),
  );
}

/** Returns one of the signed-in seeker's applications. */
export async function getApplication(userId: string, id: string) {
  const application = await findSeekerApplication(userId, id);
  return serializeApplicationForSeeker(application);
}
