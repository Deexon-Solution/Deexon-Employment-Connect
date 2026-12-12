import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { serializeInterview, type InterviewSummary } from "./interview-summary.js";

/** Lists the employer's upcoming and past interviews across their vacancies. */
export async function listInterviews(userId: string): Promise<InterviewSummary[]> {
  const employer = await requireEmployerForUser(userId);
  const interviews = await prisma.interview.findMany({
    where: { application: { job: { employerId: employer.id } } },
    orderBy: { scheduledAt: "asc" },
  });
  return interviews.map((interview) => serializeInterview(interview));
}

/** Returns the interview for one of the employer's applications, or 404. */
export async function getInterview(userId: string, applicationId: string) {
  const employer = await requireEmployerForUser(userId);
  const interview = await prisma.interview.findUnique({
    where: { applicationId },
    include: {
      application: { include: { job: { include: { employer: true } } } },
    },
  });
  if (!interview || interview.application.job.employerId !== employer.id) {
    throw new NotFoundError("Interview not found.");
  }
  return serializeInterview(interview);
}
