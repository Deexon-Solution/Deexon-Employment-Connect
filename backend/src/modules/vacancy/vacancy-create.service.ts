import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";
import { serializeEmployerVacancy } from "./vacancy.serializers.js";
import {
  uniqueJobSlug,
  resolveCategoryId,
  toJobType,
  fromJobType,
  jobInclude,
} from "./vacancy.repository.js";
import { buildSkills, buildAccommodation } from "./vacancy.serializers.js";
import { readDraftInput } from "./vacancy-types.js";
import type { VacancyDraftBody } from "./vacancy-types.js";
import {
  buildRequirementsFrom,
  emptyCounts,
  findOwnedJob,
  toDate,
} from "./vacancy-edit-helpers.js";

/** Creates a draft vacancy. Drafts may be incomplete, so missing fields fall back to placeholders. */
export async function createVacancy(userId: string, body: VacancyDraftBody) {
  const employer = await requireEmployerForUser(userId);
  const title = body.title?.trim() || "Untitled draft";
  const job = await prisma.job.create({
    data: {
      employerId: employer.id,
      slug: await uniqueJobSlug(title),
      title,
      categoryId: await resolveCategoryId(body.category),
      jobType: toJobType(body.jobType),
      location: body.location ?? "",
      description: body.description ?? "",
      requirements: body.requirements?.join("\n") ?? null,
      salaryTerms: body.salaryTerms ?? "",
      postedDate: new Date(),
      closingDate: toDate(body.closingDate),
      status: "DRAFT",
      draftInput: body as Prisma.InputJsonValue,
    },
    include: jobInclude,
  });
  return serializeEmployerVacancy(job, emptyCounts);
}

/** Duplicates a vacancy's form fields into a new draft without copying applicants or moderation. */
export async function duplicateVacancy(userId: string, id: string) {
  const job = await findOwnedJob(userId, id);
  const draft = readDraftInput(job.draftInput);
  const title = `${job.title} (copy)`;
  const form: VacancyDraftBody = {
    title,
    category: job.category?.name,
    description: job.description,
    location: job.location,
    jobType: fromJobType(job.jobType) as VacancyDraftBody["jobType"],
    requirements: buildRequirementsFrom(job),
    skills: buildSkills(job),
    salaryTerms: job.salaryTerms,
    closingDate: draft.closingDate ?? job.closingDate.toISOString(),
    accommodation: buildAccommodation(job),
  };
  const created = await prisma.job.create({
    data: {
      employerId: job.employerId,
      slug: await uniqueJobSlug(title),
      title,
      categoryId: job.category?.id ?? (await resolveCategoryId(form.category)),
      jobType: job.jobType,
      location: job.location,
      description: job.description,
      requirements: job.requirements,
      salaryTerms: job.salaryTerms,
      postedDate: new Date(),
      closingDate: toDate(form.closingDate),
      status: "DRAFT",
      draftInput: form as Prisma.InputJsonValue,
    },
    include: jobInclude,
  });
  return serializeEmployerVacancy(created, emptyCounts);
}
