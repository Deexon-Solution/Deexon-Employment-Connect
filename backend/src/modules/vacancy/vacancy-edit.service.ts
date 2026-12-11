import type { Prisma } from "../../generated/prisma/client.js";
import { ConflictError, NotFoundError } from "../../lib/errors.js";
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
import { applicantCountsFor } from "./vacancy-status.js";
import { buildSkills, buildAccommodation } from "./vacancy.serializers.js";
import { readDraftInput } from "./vacancy-types.js";
import type { VacancyDraftBody } from "./vacancy-types.js";

const emptyCounts = applicantCountsFor([]);

async function findOwnedJob(userId: string, id: string) {
  const employer = await requireEmployerForUser(userId);
  const job = await prisma.job.findUnique({ where: { id }, include: jobInclude });
  if (!job || job.employerId !== employer.id) {
    throw new NotFoundError("Vacancy not found.");
  }
  return job;
}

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

/** Merges supplied fields into an editable draft, preserving earlier answers in `draftInput`. */
export async function updateVacancy(userId: string, id: string, body: VacancyDraftBody) {
  const job = await findOwnedJob(userId, id);
  const draft = readDraftInput(job.draftInput);
  const mergedDraft = {
    ...draft,
    ...body,
    accommodation: { ...(draft.accommodation ?? {}), ...(body.accommodation ?? {}) },
  };

  const updated = await prisma.job.update({
    where: { id },
    data: {
      ...(body.title !== undefined
        ? { title: body.title, slug: await uniqueJobSlug(body.title, id) }
        : {}),
      ...(body.category !== undefined
        ? { categoryId: await resolveCategoryId(body.category) }
        : {}),
      ...(body.location !== undefined ? { location: body.location } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.salaryTerms !== undefined ? { salaryTerms: body.salaryTerms } : {}),
      ...(body.jobType !== undefined ? { jobType: toJobType(body.jobType) } : {}),
      ...(body.requirements !== undefined ? { requirements: body.requirements.join("\n") } : {}),
      ...(body.closingDate !== undefined ? { closingDate: toDate(body.closingDate) } : {}),
      draftInput: mergedDraft as Prisma.InputJsonValue,
    },
    include: jobInclude,
  });
  return serializeEmployerVacancy(updated, await countsForJob(id));
}

/** Closes a live vacancy. Other statuses cannot be closed by the employer. */
export async function closeVacancy(userId: string, id: string) {
  const job = await findOwnedJob(userId, id);
  if (job.status !== "LIVE") {
    throw new ConflictError("Only live vacancies can be closed.");
  }
  const updated = await prisma.job.update({
    where: { id },
    data: { status: "CLOSED" },
    include: jobInclude,
  });
  return serializeEmployerVacancy(updated, await countsForJob(id));
}

/** Duplicates a vacancy's form fields into a new draft without copying applicants or moderation state. */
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

/** Reads `HH:mm`-safe date input, falling back to now so draft rows always have a closing date. */
function toDate(value: string | undefined): Date {
  if (value) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

function buildRequirementsFrom(job: { requirements: string | null }): string[] {
  if (job.requirements) {
    return job.requirements.split("\n").filter(Boolean);
  }
  return [];
}

async function countsForJob(jobId: string) {
  const applications = await prisma.application.findMany({
    where: { jobId },
    select: { status: true },
  });
  return applicantCountsFor(applications.map((application) => application.status));
}
