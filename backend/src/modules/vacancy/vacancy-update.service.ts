import type { Prisma } from "../../generated/prisma/client.js";
import { ConflictError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { serializeEmployerVacancy } from "./vacancy.serializers.js";
import { uniqueJobSlug, resolveCategoryId, toJobType, jobInclude } from "./vacancy.repository.js";
import { readDraftInput } from "./vacancy-types.js";
import type { VacancyDraftBody } from "./vacancy-types.js";
import { countsForJob, findOwnedJob, toDate } from "./vacancy-edit-helpers.js";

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
