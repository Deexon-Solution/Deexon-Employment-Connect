import { Prisma } from "../../generated/prisma/client.js";
import type { Job } from "../../generated/prisma/client.js";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";
import { vacancyInputSchema } from "./vacancy.schemas.js";
import {
  fromJobType,
  jobInclude,
  resolveCategoryId,
  resolveSkillIds,
  toAccommodationRow,
  toJobType,
  uniqueJobSlug,
} from "./vacancy.repository.js";
import {
  buildAccommodation,
  buildSkills,
  serializeEmployerVacancy,
} from "./vacancy.serializers.js";
import { applicantCountsFor, closeExpiredVacancies } from "./vacancy-status.js";
import type { ModerationStatus, JobWithRelations, VacancyDraftBody } from "./vacancy-types.js";
import { readDraftInput } from "./vacancy-types.js";

const emptyCounts = applicantCountsFor([]);

async function countsForJob(jobId: string) {
  const applications = await prisma.application.findMany({
    where: { jobId },
    select: { status: true },
  });
  return applicantCountsFor(applications.map((application) => application.status));
}

async function findOwnedJob(userId: string, id: string) {
  const employer = await requireEmployerForUser(userId);
  const job = await prisma.job.findUnique({ where: { id }, include: jobInclude });
  if (!job || job.employerId !== employer.id) {
    throw new NotFoundError("Vacancy not found.");
  }
  return job;
}

function assertEditable(job: { status: Job["status"] }): void {
  if (job.status !== "DRAFT" && job.status !== "CHANGES_REQUESTED") {
    throw new ConflictError("Only drafts or change-requested vacancies can be edited.");
  }
}

/**
 * Lists an employer's vacancies, newest update first, with an optional moderation filter.
 * Expired jobs are marked closed first so the read is consistent with the public list.
 */
export async function listMyVacancies(
  userId: string,
  input: { status?: ModerationStatus; limit: number; cursor?: string | null },
) {
  await closeExpiredVacancies();
  const employer = await requireEmployerForUser(userId);

  const jobs = await prisma.job.findMany({
    where: {
      employerId: employer.id,
      ...(input.status
        ? { status: input.status === "PENDING_REVIEW" ? "IN_REVIEW" : input.status }
        : {}),
    },
    include: { ...jobInclude, applications: { select: { status: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });

  const items = jobs.map((job) =>
    serializeEmployerVacancy(
      job,
      applicantCountsFor(job.applications.map((application) => application.status)),
    ),
  );
  return paginate(items, input.limit, decodeCursor(input.cursor));
}

/** Returns one owned vacancy by id, or 404 when it belongs to another employer. */
export async function getMyVacancy(userId: string, id: string) {
  await closeExpiredVacancies();
  const job = await findOwnedJob(userId, id);
  return serializeEmployerVacancy(job, await countsForJob(job.id));
}

/**
 * Creates a draft vacancy. Drafts may be incomplete, so missing fields fall back to placeholders.
 */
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

/**
 * Merges supplied fields into an editable draft, preserving earlier answers in `draftInput`.
 * Rejects edits unless the vacancy is a draft or was returned for changes.
 */
export async function updateVacancy(userId: string, id: string, body: VacancyDraftBody) {
  const job = await findOwnedJob(userId, id);
  assertEditable(job);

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

function buildSubmitCandidate(job: JobWithRelations): VacancyDraftBody {
  const draft = readDraftInput(job.draftInput);
  return {
    title: draft.title ?? job.title,
    category: draft.category,
    description: draft.description ?? job.description,
    location: draft.location ?? job.location,
    jobType: (draft.jobType ?? fromJobType(job.jobType)) as VacancyDraftBody["jobType"],
    requirements: draft.requirements ?? buildRequirementsFrom(job),
    skills: draft.skills ?? buildSkills(job),
    salaryTerms: draft.salaryTerms ?? job.salaryTerms,
    closingDate: draft.closingDate ?? job.closingDate.toISOString(),
    accommodation: draft.accommodation ?? buildAccommodation(job),
  };
}

/**
 * Validates a complete draft and moves it to review. Requires a verified business and complete
 * accommodation, then persists the final accommodation and skills rows.
 */
export async function submitVacancy(userId: string, id: string) {
  const employer = await requireEmployerForUser(userId);
  const job = await prisma.job.findUnique({ where: { id }, include: jobInclude });
  if (!job || job.employerId !== employer.id) {
    throw new NotFoundError("Vacancy not found.");
  }
  assertEditable(job);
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

/**
 * Duplicates a vacancy's form fields into a new draft. Applicants and moderation state are not
 * copied; the new job starts as a `DRAFT` owned by the same employer.
 */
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

function buildRequirementsFrom(job: { requirements: string | null }): string[] {
  if (job.requirements) {
    return job.requirements.split("\n").filter(Boolean);
  }
  return [];
}
