import { employers, vacancies } from "@/mocks/seeker";
import { isClosed, matchesFilters, ownedEmployerId, profileFor, saved, store, wait } from "./helpers";
import type { VacancyFilters } from "@/types";

export async function listVacancies(filters: VacancyFilters = {}, viewerId?: string) { const owned = ownedEmployerId(viewerId);
  const result = vacancies.filter((vacancy) => matchesFilters(vacancy, filters));
  return wait(result.map((vacancy) => ({ ...vacancy, ownVacancy: !!owned && vacancy.employerId === owned })));
}
export async function getVacancy(slugOrId: string) { return wait(vacancies.find((item) => item.id === slugOrId || item.slug === slugOrId)); }
export async function getMatches(showAll = false, viewerId?: string, filters: VacancyFilters = {}) { const viewer = profileFor(viewerId) ?? store.profile; const viewerKey = viewerId ?? store.profile.userId; const owned = ownedEmployerId(viewerId); const applied = new Set(store.applications.filter((item) => item.seekerId === viewerKey).map((item) => item.vacancyId)); const result = vacancies.filter((item) => matchesFilters(item, filters)).filter((item) => !isClosed(item) && !applied.has(item.id)).filter((item) => !owned || item.employerId !== owned).filter((item) => showAll || !viewer.needsAccommodation || item.accommodation.provided).map((item) => ({ vacancy: item, score: (viewer.preferredCategories.includes(item.category) ? 4 : 0) + (item.location === viewer.location ? 3 : 0) + item.skills.filter((skill) => viewer.skills.includes(skill)).length + (item.accommodation.provided ? 2 : 0), reasons: [viewer.preferredCategories.includes(item.category) && "Preferred category", item.location === viewer.location && "Near your location", item.skills.some((skill) => viewer.skills.includes(skill)) && "Matches your skills", item.accommodation.provided && "Accommodation provided"].filter(Boolean) as string[] })).sort((a, b) => b.score - a.score); return wait(result); }
export async function saveVacancy(id: string) { if (saved.has(id)) saved.delete(id); else saved.add(id); return wait(saved.has(id)); }
export async function listSavedVacancies(filters: VacancyFilters = {}) { return wait(vacancies.filter((item) => saved.has(item.id) && matchesFilters(item, filters))); }
export function getEmployer(id: string) { return employers.find((employer) => employer.id === id); }
export function getSavedIds() { return saved; }
