import { USE_MOCKS } from "@/services/config";
import { simulationUnavailable } from "../helpers";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerVacancyService } from "./types";

export type * from "./types";

export const listMyVacancies: EmployerVacancyService["listMyVacancies"] = USE_MOCKS
  ? mock.listMyVacancies
  : http.listMyVacancies;
export const getMyVacancy: EmployerVacancyService["getMyVacancy"] = USE_MOCKS
  ? mock.getMyVacancy
  : http.getMyVacancy;
export const createVacancy: EmployerVacancyService["createVacancy"] = USE_MOCKS
  ? mock.createVacancy
  : http.createVacancy;
export const updateVacancy: EmployerVacancyService["updateVacancy"] = USE_MOCKS
  ? mock.updateVacancy
  : http.updateVacancy;
export const submitVacancy: EmployerVacancyService["submitVacancy"] = USE_MOCKS
  ? mock.submitVacancy
  : http.submitVacancy;
export const closeVacancy: EmployerVacancyService["closeVacancy"] = USE_MOCKS
  ? mock.closeVacancy
  : http.closeVacancy;
export const duplicateVacancy: EmployerVacancyService["duplicateVacancy"] = USE_MOCKS
  ? mock.duplicateVacancy
  : http.duplicateVacancy;
export const simulateAdminDecision: typeof mock.simulateAdminDecision = USE_MOCKS
  ? mock.simulateAdminDecision
  : simulationUnavailable;
