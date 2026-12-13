import type { Employer, Page, Vacancy, VacancyFilters } from "@/types";

export type VacancyMatch = { vacancy: Vacancy; score: number; reasons: string[] };

export type VacancyService = {
  listVacancies: (
    filters?: VacancyFilters,
    cursor?: string,
    limit?: number,
  ) => Promise<Page<Vacancy>>;
  getVacancy: (slugOrId: string) => Promise<Vacancy>;
  getMatches: (
    showAll?: boolean,
    filters?: VacancyFilters,
    cursor?: string,
  ) => Promise<Page<VacancyMatch>>;
  saveVacancy: (id: string) => Promise<boolean>;
  listSavedVacancies: (
    filters?: VacancyFilters,
    cursor?: string,
    limit?: number,
  ) => Promise<Page<Vacancy>>;
  getEmployer: (id: string) => Employer;
  getSavedIds: () => Set<string>;
};
