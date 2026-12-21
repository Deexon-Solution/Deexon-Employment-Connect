import { decodeCursor, paginate } from "../../lib/pagination.js";
import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { jobInclude } from "../vacancy/vacancy.repository.js";
import { serializeEmployerVacancy } from "../vacancy/vacancy.serializers.js";
import { applicantCountsFor } from "../vacancy/vacancy-status.js";

export type ModeratedJob = {
  id: string;
  slug: string;
  title: string;
  location: string;
  status: string;
  moderationStatus: string;
  moderationNote: string | null;
  employerName: string;
  employerVerificationStatus: string;
  updatedAt: string;
};

/**
 * Lists jobs for moderation with the employer's name and verification status: the review queue
 * oldest first, or live jobs newest first so staff can find one to take down.
 */
export async function listJobsForModeration(input: {
  status: "IN_REVIEW" | "LIVE";
  limit: number;
  cursor?: string | null;
}): Promise<{
  items: ModeratedJob[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total?: number };
}> {
  const jobs = await prisma.job.findMany({
    where: { status: input.status },
    include: { employer: { select: { name: true, verificationStatus: true } } },
    orderBy: [{ updatedAt: input.status === "LIVE" ? "desc" : "asc" }, { id: "asc" }],
  });
  const items = jobs.map((job) => ({
    id: job.id,
    slug: job.slug,
    title: job.title,
    location: job.location,
    status: job.status,
    moderationStatus: job.status,
    moderationNote: job.moderationNote,
    employerName: job.employer.name,
    employerVerificationStatus: job.employer.verificationStatus,
    updatedAt: job.updatedAt.toISOString(),
  }));
  const page = paginate(items, input.limit, decodeCursor(input.cursor));
  return {
    items: page.items,
    pageInfo: {
      nextCursor: page.pageInfo.nextCursor,
      hasMore: page.pageInfo.hasMore,
      total: page.pageInfo.total ?? undefined,
    },
  };
}

/** Returns one job under review with every submitted field, including accommodation. */
export async function getJobForModeration(jobId: string): Promise<{
  id: string;
  title: string;
  description: string;
  requirements: string[];
  salaryTerms: string;
  location: string;
  jobType: string;
  category: string;
  closingDate: string;
  moderationStatus: string;
  moderationNote: string | null;
  employer: { id: string; name: string; verificationStatus: string };
  accommodation: {
    provided: boolean;
    sharing: string;
    cost: string;
    distance: string;
    meals: boolean;
    utilities: boolean;
    transport: boolean;
  } | null;
  skills: string[];
}> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { ...jobInclude, applications: { select: { status: true } } },
  });
  if (!job) {
    throw new NotFoundError("Vacancy not found.");
  }
  const counts = applicantCountsFor(job.applications.map((application) => application.status));
  const serialized = serializeEmployerVacancy(
    job as unknown as Parameters<typeof serializeEmployerVacancy>[0],
    counts,
  );
  return {
    id: serialized.id,
    title: serialized.title,
    description: serialized.description,
    requirements: serialized.requirements,
    salaryTerms: serialized.salaryTerms,
    location: serialized.location,
    jobType: serialized.jobType,
    category: serialized.category,
    closingDate: serialized.closingDate,
    moderationStatus: serialized.moderationStatus,
    moderationNote: serialized.moderationNote ?? null,
    employer: serialized.employer
      ? {
          id: serialized.employer.id,
          name: serialized.employer.name,
          verificationStatus: serialized.employer.verificationStatus,
        }
      : { id: "", name: "", verificationStatus: "" },
    accommodation: serialized.accommodation,
    skills: serialized.skills,
  };
}
