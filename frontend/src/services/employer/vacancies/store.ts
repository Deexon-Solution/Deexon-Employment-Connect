import { NotFoundError } from "@/lib/errors";
import { stageForStatus } from "@/lib/pipeline";
import { employerVacancies } from "@/mocks/employer";
import type { EmployerVacancyRecord } from "@/mocks/employer-vacancies";
import { employers, vacancies } from "@/mocks/seeker";
import { vacancyDraftInputSchema } from "@/schemas/employer";
import { dateValue } from "@/schemas/employer-dates";
import { store } from "@/services/seeker/helpers";
import type { EmployerVacancy, Vacancy, VacancyDraftInput, VacancyInput } from "@/types";
import { requireEmployer } from "../profile/store";

const records = new Map(employerVacancies.map((item) => [item.id, structuredClone(item)]));
const calendarDate = dateValue("Enter a valid closing date.");
const emptyCounts = { NEW: 0, SHORTLISTED: 0, INTERVIEW: 0, OFFER: 0, PLACED: 0, NOT_SELECTED: 0 };

export function vacanciesFor(employerId: string) {
  return Array.from(records.values()).filter((item) => item.employerId === employerId);
}

export function requireOwnedVacancy(id: string, employerId = requireEmployer().id) {
  const job = records.get(id);
  if (job?.employerId !== employerId) {
    throw new NotFoundError("Job not found.");
  }
  return job;
}

export function vacancySnapshot(job: EmployerVacancyRecord): EmployerVacancy {
  const applicantCounts = { ...emptyCounts };
  for (const { vacancyId, status } of store.applications) {
    if (vacancyId === job.id) {
      applicantCounts[stageForStatus(status)] += 1;
    }
  }
  return structuredClone({ ...job, applicantCounts });
}

export function editableInput(job: EmployerVacancyRecord) {
  return job.draftInput ?? vacancyDraftInputSchema.parse(job);
}

export function projectDraft(input: VacancyDraftInput): VacancyInput {
  const room = input.accommodation;
  return {
    title: input.title ?? "",
    category: input.category ?? "",
    location: input.location ?? "",
    description: input.description ?? "",
    jobType: input.jobType ?? "Full-time",
    salaryTerms: input.salaryTerms ?? "",
    closingDate: calendarDate.safeParse(input.closingDate).data ?? "",
    skills: input.skills ?? [],
    requirements: input.requirements ?? [],
    accommodation: {
      provided: room?.provided ?? false,
      sharing: room?.sharing ?? "shared",
      cost: room?.cost ?? "free",
      deductionAmount:
        room?.deductionAmount && room.deductionAmount > 0 ? room.deductionAmount : undefined,
      distance: room?.distance ?? "on_site",
      distanceKm: room?.distanceKm && room.distanceKm > 0 ? room.distanceKm : undefined,
      meals: room?.meals ?? false,
      utilities: room?.utilities ?? false,
      transport: room?.transport ?? false,
    },
  };
}

export function addDraft(employerId: string, draftInput: VacancyDraftInput): EmployerVacancyRecord {
  const id = `vac-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const job: EmployerVacancyRecord = {
    ...projectDraft(draftInput),
    id,
    slug: id,
    employerId,
    postedDate: now,
    updatedAt: now,
    status: "DRAFT",
    moderationStatus: "DRAFT",
    draftInput,
  };
  records.set(id, job);
  return job;
}

export function syncPublicVacancy(job: EmployerVacancyRecord) {
  const index = vacancies.findIndex((item) => item.id === job.id);
  if (job.status !== "OPEN" && index < 0) {
    return;
  }

  const publicVacancy: Vacancy = {
    id: job.id,
    slug: job.slug,
    employerId: job.employerId,
    title: job.title,
    category: job.category,
    description: job.description,
    location: job.location,
    jobType: job.jobType,
    salaryTerms: job.salaryTerms,
    skills: job.skills,
    accommodation: job.accommodation,
    status: job.status,
    postedDate: job.postedDate,
    // The existing seeker expiry check expects an instant, not a calendar day.
    closingDate:
      job.closingDate.length === 10 ? `${job.closingDate}T23:59:59.999+01:00` : job.closingDate,
    employer: employers.find((item) => item.id === job.employerId),
  };
  if (index < 0) {
    vacancies.unshift(publicVacancy);
  } else {
    vacancies[index] = publicVacancy;
  }
}
