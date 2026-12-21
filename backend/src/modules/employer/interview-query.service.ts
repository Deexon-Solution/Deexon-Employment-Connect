import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { serializeInterview } from "./interview-summary.js";
import { applicationJobInclude } from "../application/application-vacancy.js";

/** Returns the interview for one of the employer's applications, or 404. */
export async function getInterview(userId: string, applicationId: string) {
  const employer = await requireEmployerForUser(userId);
  const interview = await prisma.interview.findUnique({
    where: { applicationId },
    include: {
      application: { include: { job: applicationJobInclude } },
    },
  });
  if (!interview || interview.application.job.employerId !== employer.id) {
    throw new NotFoundError("Interview not found.");
  }
  return serializeInterview(interview);
}
