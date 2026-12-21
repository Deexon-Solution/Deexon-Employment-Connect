import { employers, reviews, vacancies } from "@/mocks/seeker";
import { NotFoundError } from "@/lib/errors";
import {
  isClosed,
  matchesFilters,
  ownedEmployerId,
  profileFor,
  saved,
  store,
  wait,
} from "../helpers";
import type { VacancyService } from "./types";

export const listVacancies: VacancyService["listVacancies"] = async (filters = {}) => {
  const owned = ownedEmployerId();
  const result = vacancies.filter((vacancy) => matchesFilters(vacancy, filters));
  const page = result.map((vacancy) => ({
    ...vacancy,
    ownVacancy: !!owned && vacancy.employerId === owned,
  }));
  return wait({ items: page, pageInfo: { nextCursor: null, hasMore: false, total: page.length } });
};

export const getVacancy: VacancyService["getVacancy"] = async (slugOrId) => {
  const vacancy = vacancies.find((item) => item.id === slugOrId || item.slug === slugOrId);
  if (!vacancy) throw new NotFoundError("Vacancy not found.");
  return wait(vacancy);
};

export const getMatches: VacancyService["getMatches"] = async (showAll = false, filters = {}) => {
  const viewer = profileFor();
  const viewerKey = viewer.userId;
  const owned = ownedEmployerId();
  const applied = new Set(
    store.applications.filter((item) => item.seekerId === viewerKey).map((item) => item.vacancyId),
  );
  const result = vacancies
    .filter((item) => matchesFilters(item, filters))
    .filter((item) => !isClosed(item) && !applied.has(item.id))
    .filter((item) => !owned || item.employerId !== owned)
    .filter((item) => showAll || !viewer.needsAccommodation || item.accommodation.provided)
    .map((item) => ({
      vacancy: item,
      score:
        (viewer.preferredCategories.includes(item.category) ? 4 : 0) +
        (item.location === viewer.location ? 3 : 0) +
        item.skills.filter((skill) => viewer.skills.includes(skill)).length +
        (item.accommodation.provided ? 2 : 0),
      reasons: [
        viewer.preferredCategories.includes(item.category) && "Preferred category",
        item.location === viewer.location && "Near your location",
        item.skills.some((skill) => viewer.skills.includes(skill)) && "Matches your skills",
        item.accommodation.provided && "Accommodation provided",
      ].filter(Boolean) as string[],
    }))
    .sort((a, b) => b.score - a.score);
  return wait({
    items: result,
    pageInfo: { nextCursor: null, hasMore: false, total: result.length },
  });
};

export const saveVacancy: VacancyService["saveVacancy"] = async (id) => {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  return wait(saved.has(id));
};

export const listSavedVacancies: VacancyService["listSavedVacancies"] = async (filters = {}) => {
  const result = vacancies.filter((item) => saved.has(item.id) && matchesFilters(item, filters));
  return wait({
    items: result,
    pageInfo: { nextCursor: null, hasMore: false, total: result.length },
  });
};

export const fetchEmployer: VacancyService["fetchEmployer"] = async (id) => getEmployer(id);

export const getEmployer: VacancyService["getEmployer"] = (id) => {
  const employer = employers.find((item) => item.id === id);
  if (!employer) throw new NotFoundError("Employer not found.");
  const employerReviews = reviews.filter(
    (review) => review.employerId === id && review.status === "VISIBLE",
  );
  const reviewCount = employerReviews.length;
  const averageRating = reviewCount
    ? Math.round(
        (employerReviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount) * 10,
      ) / 10
    : 0;
  return { ...employer, averageRating, reviewCount };
};

export const getSavedIds: VacancyService["getSavedIds"] = () => saved;
