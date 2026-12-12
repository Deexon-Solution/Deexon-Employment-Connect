import { Router } from "express";

import {
  getPublicEmployer,
  getPublicVacancy,
  listCategories,
  listPublicVacancies,
  listSkills,
} from "./vacancy-public.controller.js";
import { listEmployerReviews } from "../../modules/reviews/reviews.controller.js";

/** Router for public vacancy, employer, category and skill lookups. */
export const publicVacancyRouter = Router();

publicVacancyRouter.get("/vacancies", listPublicVacancies);
publicVacancyRouter.get("/vacancies/:idOrSlug", getPublicVacancy);
publicVacancyRouter.get("/employers/:id", getPublicEmployer);
publicVacancyRouter.get("/employers/:id/reviews", listEmployerReviews);
publicVacancyRouter.get("/categories", listCategories);
publicVacancyRouter.get("/skills", listSkills);
