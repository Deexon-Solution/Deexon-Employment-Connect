import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import {
  closeVacancy,
  createVacancy,
  duplicateVacancy,
  getMyVacancy,
  listMyVacancies,
  submitVacancy,
  updateVacancy,
} from "./vacancy-employer.controller.js";
import { vacancyDraftInputSchema } from "./vacancy.schemas.js";

/** Router for the signed-in employer's vacancy management. */
export const employerVacancyRouter = Router();

employerVacancyRouter.use(requireAuth);
employerVacancyRouter.use(requireRole("EMPLOYER"));

employerVacancyRouter.get("/", listMyVacancies);
employerVacancyRouter.get("/:id", getMyVacancy);
employerVacancyRouter.post("/", validate(vacancyDraftInputSchema), createVacancy);
employerVacancyRouter.patch("/:id", validate(vacancyDraftInputSchema), updateVacancy);
employerVacancyRouter.post("/:id/submit", submitVacancy);
employerVacancyRouter.post("/:id/close", closeVacancy);
employerVacancyRouter.post("/:id/duplicate", duplicateVacancy);
