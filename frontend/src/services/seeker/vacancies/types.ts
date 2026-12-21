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
  /** Reads a business already loaded with a job (no request). Throws NotFoundError if absent. */
  getEmployer: (id: string) => Employer;
  /** Loads a business's public profile. Rejects with NotFoundError when it does not exist. */
  fetchEmployer: (id: string) => Promise<Employer>;
  getSavedIds: () => Set<string>;
};
