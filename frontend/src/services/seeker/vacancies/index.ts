import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { VacancyService } from "./types";

export type * from "./types";

export const listVacancies: VacancyService["listVacancies"] = USE_MOCKS
  ? mock.listVacancies
  : http.listVacancies;
export const getVacancy: VacancyService["getVacancy"] = USE_MOCKS
  ? mock.getVacancy
  : http.getVacancy;
export const getMatches: VacancyService["getMatches"] = USE_MOCKS
  ? mock.getMatches
  : http.getMatches;
export const saveVacancy: VacancyService["saveVacancy"] = USE_MOCKS
  ? mock.saveVacancy
  : http.saveVacancy;
export const listSavedVacancies: VacancyService["listSavedVacancies"] = USE_MOCKS
  ? mock.listSavedVacancies
  : http.listSavedVacancies;
export const getEmployer: VacancyService["getEmployer"] = USE_MOCKS
  ? mock.getEmployer
  : http.getEmployer;
export const getSavedIds: VacancyService["getSavedIds"] = USE_MOCKS
  ? mock.getSavedIds
  : http.getSavedIds;
