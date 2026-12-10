import { apiRequest } from "@/lib/api";
import { employerVacancySchema } from "@/schemas/employer";
import { employerPath, getEmployerPage } from "../http";
import type { EmployerVacancyService } from "./types";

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
