import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { uploadSingleFile } from "../../middleware/multer.js";
import { validate } from "../../middleware/validate.js";
import { employerVacancyRouter } from "../vacancy/vacancy.routes.js";
import {
  addEmployerDocument,
  getMyEmployer,
  removeEmployerDocument,
  submitVerification,
  updateMyEmployer,
} from "./employer.controller.js";
import { businessSetupSchema } from "./employer.schemas.js";

export const employerRouter = Router();

employerRouter.use(requireAuth);
employerRouter.use(requireRole("EMPLOYER"));

employerRouter.get("/me", getMyEmployer);
employerRouter.put("/me", validate(businessSetupSchema), updateMyEmployer);
employerRouter.post("/me/documents", uploadSingleFile, addEmployerDocument);
employerRouter.delete("/me/documents/:id", removeEmployerDocument);
employerRouter.post("/me/verification/submit", submitVerification);
employerRouter.use("/vacancies", employerVacancyRouter);
