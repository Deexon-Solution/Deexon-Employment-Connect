import { apiRequest } from "@/lib/api";
import { employerVacancySchema } from "@/schemas/employer";
import { employerPath, getEmployerPage } from "../http";
import type { EmployerVacancyService } from "./types";
import type { EmployerVacancy } from "@/types";

export const listMyVacancies: EmployerVacancyService["listMyVacancies"] = (status) =>
  getEmployerPage(employerPath("vacancies"), employerVacancySchema, { status });

export const getMyVacancy: EmployerVacancyService["getMyVacancy"] = (id) =>
  apiRequest(employerPath("vacancies", id), undefined, employerVacancySchema);

export const createVacancy: EmployerVacancyService["createVacancy"] = (input) =>
  apiRequest(
    employerPath("vacancies"),
    { method: "POST", body: JSON.stringify(input) },
    employerVacancySchema,
  );

export const updateVacancy: EmployerVacancyService["updateVacancy"] = (id, input) =>
  apiRequest(
    employerPath("vacancies", id),
    { method: "PATCH", body: JSON.stringify(input) },
    employerVacancySchema,
  );

export const submitVacancy: EmployerVacancyService["submitVacancy"] = (id) =>
  apiRequest(employerPath("vacancies", id, "submit"), { method: "POST" }, employerVacancySchema);

export const closeVacancy: EmployerVacancyService["closeVacancy"] = (id) =>
  apiRequest(employerPath("vacancies", id, "close"), { method: "POST" }, employerVacancySchema);

export const duplicateVacancy: EmployerVacancyService["duplicateVacancy"] = (id) =>
  apiRequest(employerPath("vacancies", id, "duplicate"), { method: "POST" }, employerVacancySchema);

/**
 * Simulates an admin job moderation decision against the dev-only endpoint.
 * Development only: throws in production builds.
 *
 * @param id - the vacancy to moderate.
 * @param decision - "approve" publishes the job, "request_changes" sends it back.
 * @param note - optional moderation note.
 * @returns the updated employer vacancy.
 * @throws in production builds or when the moderation request fails.
 */
export async function simulateAdminDecision(
  id: string,
  decision: "approve" | "request_changes",
  note?: string,
): Promise<EmployerVacancy> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Simulated admin decisions are only available in development.");
  }
  const status = decision === "approve" ? "LIVE" : "CHANGES_REQUESTED";
  return apiRequest(
    `/v1/dev/vacancies/${encodeURIComponent(id)}/moderation`,
    {
      method: "POST",
      body: JSON.stringify({ status, note }),
    },
    employerVacancySchema,
  );
}
