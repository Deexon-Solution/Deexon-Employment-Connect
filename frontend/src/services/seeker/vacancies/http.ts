import { apiRequest } from "@/lib/api";
import { NotFoundError } from "@/lib/errors";
import { employerSchema } from "@/schemas/data";
import {
  matchPageSchema,
  savedResponseSchema,
  vacancyPageSchema,
  vacancyResponseSchema,
} from "@/schemas/contracts";
import type { Employer, Vacancy, VacancyFilters } from "@/types";
import type { VacancyService } from "./types";

const employerCache = new Map<string, Employer>();
const savedCache = new Set<string>();

function remember(vacancy: Vacancy) {
  if (typeof window === "undefined") return;
  if (vacancy.employer) employerCache.set(vacancy.employer.id, vacancy.employer);
  if (vacancy.saved !== undefined) {
    if (vacancy.saved) savedCache.add(vacancy.id);
    else savedCache.delete(vacancy.id);
  }
}

function rememberAll(vacancies: Vacancy[]) {
  vacancies.forEach(remember);
}

function vacancyParams(filters: VacancyFilters, limit = 100, cursor?: string) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) {
    params.set("cursor", cursor);
  }
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);
  if (filters.location) params.set("location", filters.location);
  if (filters.jobType) params.set("jobType", filters.jobType);
  if (filters.skills?.length) params.set("skills", filters.skills.join(","));
  if (filters.accommodationProvided !== undefined)
    params.set("accommodationProvided", String(filters.accommodationProvided));
  if (filters.accommodationSharing)
    params.set("accommodationSharing", filters.accommodationSharing);
  if (filters.accommodationCost) params.set("accommodationCost", filters.accommodationCost);
  if (filters.distance) params.set("distance", filters.distance);
  if (filters.maxDistanceKm !== undefined)
    params.set("maxDistanceKm", String(filters.maxDistanceKm));
  return params;
}

export const listVacancies: VacancyService["listVacancies"] = async (
  filters = {},
  cursor,
  limit = 100,
) => {
  const data = await apiRequest(
    `/v1/vacancies?${vacancyParams(filters, limit, cursor)}`,
    undefined,
    vacancyPageSchema,
  );
  rememberAll(data.items);
  return data;
};

export const getVacancy: VacancyService["getVacancy"] = async (slugOrId) => {
  const vacancy = await apiRequest(
    `/v1/vacancies/${encodeURIComponent(slugOrId)}`,
    undefined,
    vacancyResponseSchema,
  );
  remember(vacancy);
  return vacancy;
};

export const getMatches: VacancyService["getMatches"] = async (
  showAll = false,
  filters = {},
  cursor,
) => {
  const params = vacancyParams(filters);
  if (cursor) params.set("cursor", cursor);
  if (showAll) params.set("showAll", "true");
  const data = await apiRequest(`/v1/me/matches?${params}`, undefined, matchPageSchema);
  rememberAll(data.items.map((item) => item.vacancy));
  return data;
};

export const saveVacancy: VacancyService["saveVacancy"] = async (id) => {
  const shouldSave = !savedCache.has(id);
  const data = await apiRequest(
    `/v1/me/saved-vacancies/${encodeURIComponent(id)}`,
    { method: shouldSave ? "PUT" : "DELETE" },
    savedResponseSchema,
  );
  if (data.saved) savedCache.add(id);
  else savedCache.delete(id);
  return data.saved;
};

export const listSavedVacancies: VacancyService["listSavedVacancies"] = async (
  filters = {},
  cursor,
  limit = 100,
) => {
  const data = await apiRequest(
    `/v1/me/saved-vacancies?${vacancyParams(filters, limit, cursor)}`,
    undefined,
    vacancyPageSchema,
  );
  rememberAll(data.items);
  data.items.forEach((vacancy) => savedCache.add(vacancy.id));
  return data;
};

export const getEmployer: VacancyService["getEmployer"] = (id) => {
  const employer = employerCache.get(id);
  if (!employer) throw new NotFoundError("Employer not found.");
  return employer;
};

export const fetchEmployer: VacancyService["fetchEmployer"] = async (id) => {
  const employer = await apiRequest(
    `/v1/employers/${encodeURIComponent(id)}`,
    undefined,
    employerSchema,
  );
  employerCache.set(employer.id, employer);
  return employer;
};

export const getSavedIds: VacancyService["getSavedIds"] = () => new Set(savedCache);
