import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { VacancyService } from "./types";

export type * from "./types";

const USE_API = apiFor("seeker");
export const listVacancies: VacancyService["listVacancies"] = USE_API
  ? http.listVacancies
  : mock.listVacancies;
export const getVacancy: VacancyService["getVacancy"] = USE_API ? http.getVacancy : mock.getVacancy;
export const getMatches: VacancyService["getMatches"] = USE_API ? http.getMatches : mock.getMatches;
export const saveVacancy: VacancyService["saveVacancy"] = USE_API
  ? http.saveVacancy
  : mock.saveVacancy;
export const listSavedVacancies: VacancyService["listSavedVacancies"] = USE_API
  ? http.listSavedVacancies
  : mock.listSavedVacancies;
export const getEmployer: VacancyService["getEmployer"] = USE_API
  ? http.getEmployer
  : mock.getEmployer;
export const fetchEmployer: VacancyService["fetchEmployer"] = USE_API
  ? http.fetchEmployer
  : mock.fetchEmployer;
export const getSavedIds: VacancyService["getSavedIds"] = USE_API
  ? http.getSavedIds
  : mock.getSavedIds;
