import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { serializeApplicant } from "../application/application.serializers.js";
import type { EmployerApplicantQuery } from "./applicants.schemas.js";
import { applicantInclude } from "./applicants.service.js";
import { requireEmployerForUser } from "./employer-context.js";

/** Which hiring step an applicant list is filtered to. */
export type ApplicantListKind = "interview" | "offer";

/** Builds the filter for applicants on the employer's jobs that reached the given step. */
function whereFor(employerId: string, kind: ApplicantListKind, vacancyId?: string) {
  const job = vacancyId ? { employerId, id: vacancyId } : { employerId };
  return kind === "interview"
    ? { job, interview: { isNot: null } }
    : { job, offer: { isNot: null } };
}

/**
 * Lists the employer's applicants that have an interview or an offer, as the same applicant shape
 * the main list uses, so `application.interview` or `application.offer` is always present.
 * Interviews come soonest first; offers newest first.
 */
export async function listApplicantsWith(
  userId: string,
  kind: ApplicantListKind,
  input: EmployerApplicantQuery,
) {
  const employer = await requireEmployerForUser(userId);
  const applications = await prisma.application.findMany({
    where: whereFor(employer.id, kind, input.vacancyId),
    include: applicantInclude(),
    orderBy:
      kind === "interview"
        ? [{ interview: { scheduledAt: "asc" } }, { id: "asc" }]
        : [{ updatedAt: "desc" }, { id: "asc" }],
  });
  const items = applications.map((application) => serializeApplicant(application as never));
  return paginate(items, input.limit, decodeCursor(input.cursor));
}
