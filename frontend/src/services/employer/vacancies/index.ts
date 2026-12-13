import { apiFor } from "@/services/config";
import { simulationUnavailable } from "../helpers";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerVacancyService } from "./types";

export type * from "./types";

const USE_API = apiFor("employer");
export const listMyVacancies: EmployerVacancyService["listMyVacancies"] = USE_API
  ? http.listMyVacancies
  : mock.listMyVacancies;
export const getMyVacancy: EmployerVacancyService["getMyVacancy"] = USE_API
  ? http.getMyVacancy
  : mock.getMyVacancy;
export const createVacancy: EmployerVacancyService["createVacancy"] = USE_API
  ? http.createVacancy
  : mock.createVacancy;
export const updateVacancy: EmployerVacancyService["updateVacancy"] = USE_API
  ? http.updateVacancy
  : mock.updateVacancy;
export const submitVacancy: EmployerVacancyService["submitVacancy"] = USE_API
  ? http.submitVacancy
  : mock.submitVacancy;
export const closeVacancy: EmployerVacancyService["closeVacancy"] = USE_API
  ? http.closeVacancy
  : mock.closeVacancy;
export const duplicateVacancy: EmployerVacancyService["duplicateVacancy"] = USE_API
  ? http.duplicateVacancy
  : mock.duplicateVacancy;
export const simulateAdminDecision: typeof mock.simulateAdminDecision = USE_API
  ? http.simulateAdminDecision
  : simulationUnavailable;
