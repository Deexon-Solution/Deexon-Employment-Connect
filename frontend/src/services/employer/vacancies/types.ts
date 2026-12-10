import type { EmployerVacancy, ModerationStatus, VacancyDraftInput } from "@/types";

export type EmployerVacancyService = {
  listMyVacancies: (status?: ModerationStatus) => Promise<EmployerVacancy[]>;
  getMyVacancy: (id: string) => Promise<EmployerVacancy>;
  createVacancy: (input: VacancyDraftInput) => Promise<EmployerVacancy>;
  updateVacancy: (id: string, input: VacancyDraftInput) => Promise<EmployerVacancy>;
  submitVacancy: (id: string) => Promise<EmployerVacancy>;
  closeVacancy: (id: string) => Promise<EmployerVacancy>;
  duplicateVacancy: (id: string) => Promise<EmployerVacancy>;
};
