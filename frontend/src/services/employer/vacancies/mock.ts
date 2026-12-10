import { vacancyDraftInputSchema, vacancyInputSchema } from "@/schemas/employer";
import { wait } from "@/services/seeker/helpers";
import type { EmployerVacancy } from "@/types";
import { type AdminDecision, requireMockModeration, validate } from "../helpers";
import { requireEmployer } from "../profile/store";
import {
  addDraft,
  editableInput,
  projectDraft,
  requireOwnedVacancy,
  syncPublicVacancy,
  vacanciesFor,
  vacancySnapshot,
} from "./store";
import type { EmployerVacancyService } from "./types";

export const listMyVacancies: EmployerVacancyService["listMyVacancies"] = async (status) => {
  const jobs = vacanciesFor(requireEmployer().id)
    .filter((job) => !status || job.moderationStatus === status)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return wait(jobs.map(vacancySnapshot));
};

export const getMyVacancy: EmployerVacancyService["getMyVacancy"] = async (id) =>
  wait(vacancySnapshot(requireOwnedVacancy(id)));

export const createVacancy: EmployerVacancyService["createVacancy"] = async (input) => {
  const employer = requireEmployer();
  const draftInput = validate(vacancyDraftInputSchema, input);
  return wait(vacancySnapshot(addDraft(employer.id, draftInput)));
};

export const updateVacancy: EmployerVacancyService["updateVacancy"] = async (id, input) => {
  const job = requireOwnedVacancy(id);
  if (job.moderationStatus !== "DRAFT" && job.moderationStatus !== "CHANGES_REQUESTED") {
    throw new Error("Only drafts and jobs with changes requested can be edited.");
  }
  const oldInput = editableInput(job);
  const updates = validate(vacancyDraftInputSchema, input);
  const draftInput = { ...oldInput, ...updates };
  if (updates.accommodation) {
    draftInput.accommodation = { ...oldInput.accommodation, ...updates.accommodation };
  }
  Object.assign(job, projectDraft(draftInput), { draftInput, updatedAt: new Date().toISOString() });
  return wait(vacancySnapshot(job));
};

export const submitVacancy: EmployerVacancyService["submitVacancy"] = async (id) => {
  const employer = requireEmployer();
  const job = requireOwnedVacancy(id, employer.id);
  if (employer.verificationStatus !== "VERIFIED") {
    throw new Error("Verify your business before submitting a job for review.");
  }
  if (job.moderationStatus !== "DRAFT" && job.moderationStatus !== "CHANGES_REQUESTED") {
    throw new Error("Only drafts and jobs with changes requested can be submitted.");
  }

  Object.assign(job, validate(vacancyInputSchema, editableInput(job)), {
    moderationStatus: "PENDING_REVIEW",
    moderationNote: undefined,
    draftInput: undefined,
    updatedAt: new Date().toISOString(),
  });
  return wait(vacancySnapshot(job));
};

export const closeVacancy: EmployerVacancyService["closeVacancy"] = async (id) => {
  const job = requireOwnedVacancy(id);
  if (job.moderationStatus !== "LIVE") {
    throw new Error("Only a live job can be closed.");
  }
  job.moderationStatus = "CLOSED";
  job.status = "CLOSED";
  job.updatedAt = new Date().toISOString();
  syncPublicVacancy(job);
  return wait(vacancySnapshot(job));
};

export const duplicateVacancy: EmployerVacancyService["duplicateVacancy"] = async (id) => {
  const job = requireOwnedVacancy(id);
  const draftInput = structuredClone(editableInput(job));
  return wait(vacancySnapshot(addDraft(job.employerId, draftInput)));
};

export async function simulateAdminDecision(
  id: string,
  decision: AdminDecision,
  note?: string,
): Promise<EmployerVacancy> {
  requireMockModeration();
  const employer = requireEmployer();
  const job = requireOwnedVacancy(id, employer.id);
  if (job.moderationStatus !== "PENDING_REVIEW") {
    throw new Error("Only jobs awaiting review can be moderated.");
  }

  const now = new Date().toISOString();
  if (decision === "approve") {
    if (employer.verificationStatus !== "VERIFIED") {
      throw new Error("This business must be verified before a job can go live.");
    }
    job.moderationStatus = "LIVE";
    job.status = "OPEN";
    job.moderationNote = undefined;
    job.postedDate = now;
    syncPublicVacancy(job);
  } else {
    job.moderationStatus = "CHANGES_REQUESTED";
    job.moderationNote = note?.trim() || "Check the job details before submitting it again.";
  }
  job.updatedAt = now;
  return wait(vacancySnapshot(job));
}
