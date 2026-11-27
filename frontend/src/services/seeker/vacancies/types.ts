import type { Employer, Vacancy, VacancyFilters } from "@/types";

export type VacancyMatch = { vacancy: Vacancy; score: number; reasons: string[] };

export type VacancyService = {
  listVacancies: (filters?: VacancyFilters) => Promise<Vacancy[]>;
  getVacancy: (slugOrId: string) => Promise<Vacancy>;
  getMatches: (showAll?: boolean, filters?: VacancyFilters) => Promise<VacancyMatch[]>;
  saveVacancy: (id: string) => Promise<boolean>;
  listSavedVacancies: (filters?: VacancyFilters) => Promise<Vacancy[]>;
  getEmployer: (id: string) => Employer;
  getSavedIds: () => Set<string>;
};
