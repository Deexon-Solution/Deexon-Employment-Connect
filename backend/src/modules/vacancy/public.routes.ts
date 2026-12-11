import { Router } from "express";

import {
  getPublicEmployer,
  getPublicVacancy,
  listCategories,
  listPublicVacancies,
  listSkills,
} from "./vacancy.controller.js";

export const publicVacancyRouter = Router();

publicVacancyRouter.get("/vacancies", listPublicVacancies);
publicVacancyRouter.get("/vacancies/:idOrSlug", getPublicVacancy);
publicVacancyRouter.get("/employers/:id", getPublicEmployer);
publicVacancyRouter.get("/categories", listCategories);
publicVacancyRouter.get("/skills", listSkills);
