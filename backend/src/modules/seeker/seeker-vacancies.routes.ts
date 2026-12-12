import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import {
  listMatches,
  listSavedVacancies,
  listSavedVacancyIds,
  saveVacancy,
  unsaveVacancy,
} from "./seeker-vacancies.controller.js";

/** Router for the signed-in seeker's desired-state saved vacancies. */
export const savedVacanciesRouter = Router();

savedVacanciesRouter.use(requireAuth);
savedVacanciesRouter.get("/", listSavedVacancies);
savedVacanciesRouter.put("/:vacancyId", saveVacancy);
savedVacanciesRouter.delete("/:vacancyId", unsaveVacancy);

/** Router for the signed-in seeker's saved vacancy id cache. */
export const savedVacancyIdsRouter = Router();

savedVacancyIdsRouter.use(requireAuth);
savedVacancyIdsRouter.get("/", listSavedVacancyIds);

/** Router for the signed-in seeker's scored matches. */
export const matchesRouter = Router();

matchesRouter.use(requireAuth);
matchesRouter.get("/", listMatches);
