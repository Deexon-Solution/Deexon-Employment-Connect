import { Prisma } from "../../generated/prisma/client.js";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";
import { vacancyInputSchema } from "./vacancy.schemas.js";
import { serializeEmployerVacancy } from "./vacancy.serializers.js";
import {
  uniqueJobSlug,
  resolveCategoryId,
  resolveSkillIds,
  toAccommodationRow,
  toJobType,
  fromJobType,
  jobInclude,
} from "./vacancy.repository.js";
import { buildSkills, buildAccommodation, buildRequirements } from "./vacancy.serializers.js";
import { readDraftInput } from "./vacancy-types.js";
import { applicantCountsFor } from "./vacancy-status.js";
import type { JobWithRelations, VacancyDraftBody } from "./vacancy-types.js";

/** Merges persisted fields and saved draft answers into the payload validated on submit. */
function buildSubmitCandidate(job: JobWithRelations): VacancyDraftBody {
  const draft = readDraftInput(job.draftInput);
  return {
    title: draft.title ?? job.title,
    category: draft.category,
    description: draft.description ?? job.description,
    location: draft.location ?? job.location,
    jobType: (draft.jobType ?? fromJobType(job.jobType)) as VacancyDraftBody["jobType"],
    requirements: draft.requirements ?? buildRequirements(job),
    skills: draft.skills ?? buildSkills(job),
    salaryTerms: draft.salaryTerms ?? job.salaryTerms,
    closingDate: draft.closingDate ?? job.closingDate.toISOString(),
    accommodation: draft.accommodation ?? buildAccommodation(job),
  };
}

/** Validates a complete draft and moves it to review. Requires a verified business and complete accommodation. */
export async function submitVacancy(userId: string, id: string) {
  const employer = await requireEmployerForUser(userId);
  const job = await prisma.job.findUnique({ where: { id }, include: jobInclude });
  if (!job || job.employerId !== employer.id) {
    throw new NotFoundError("Vacancy not found.");
  }
  if (job.status !== "DRAFT" && job.status !== "CHANGES_REQUESTED") {
    throw new ConflictError("Only drafts or change-requested vacancies can be submitted.");
  }
  if (employer.verificationStatus !== "VERIFIED") {
    throw new ConflictError("Only a verified business can submit vacancies for review.");
  }

  const candidate = buildSubmitCandidate(job);
  if (!candidate.category) {
    candidate.category = job.category?.name ?? undefined;
  }
  const parsed = vacancyInputSchema.safeParse(candidate);
  if (!parsed.success) {
    const details: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.length ? issue.path.map(String).join(".") : "body";
      (details[key] ??= []).push(issue.message);
    }
    throw new ValidationError("Complete the vacancy before submitting.", details);
  }

  const vacancy = parsed.data;
  const categoryId = await resolveCategoryId(vacancy.category);
  const skillIds = await resolveSkillIds(vacancy.skills);
  const slug = await uniqueJobSlug(vacancy.title, id);
  await prisma.$transaction(async (tx) => {
    await tx.job.update({
      where: { id },
      data: {
        title: vacancy.title,
        slug,
        categoryId,
        jobType: toJobType(vacancy.jobType),
        location: vacancy.location,
        description: vacancy.description,
        requirements: vacancy.requirements.join("\n"),
        salaryTerms: vacancy.salaryTerms,
        closingDate: new Date(vacancy.closingDate),
        status: "IN_REVIEW",
        moderationNote: null,
        draftInput: Prisma.JsonNull,
      },
    });
    const accommodationRow = toAccommodationRow(vacancy.accommodation);
    await tx.jobAccommodation.upsert({
      where: { jobId: id },
      create: { jobId: id, ...accommodationRow },
      update: accommodationRow,
    });
    await tx.jobSkill.deleteMany({ where: { jobId: id } });
    if (skillIds.length > 0) {
      await tx.jobSkill.createMany({ data: skillIds.map((skillId) => ({ jobId: id, skillId })) });
    }
  });

  const updated = await prisma.job.findUniqueOrThrow({ where: { id }, include: jobInclude });
  return serializeEmployerVacancy(updated, await countsForJob(id));
}

/** Counts applicants for one vacancy by their current status. */
async function countsForJob(jobId: string) {
  const applications = await prisma.application.findMany({
    where: { jobId },
    select: { status: true },
  });
  return applicantCountsFor(applications.map((application) => application.status));
}
