import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { uploadSingleFile } from "../../middleware/multer.js";
import { validate } from "../../middleware/validate.js";
import { employerVacancyRouter } from "../vacancy/vacancy.routes.js";
import { applicantsRouter } from "./applicants.routes.js";
import {
  getDashboard,
  getNotificationPreferences,
  putNotificationPreferences,
} from "./employer-extras.controller.js";
import {
  addEmployerDocument,
  getDocumentUrl,
  getMyEmployer,
  removeEmployerDocument,
  submitVerification,
  updateMyEmployer,
} from "./employer.controller.js";
import { businessSetupSchema, employerDocumentParamSchema } from "./employer.schemas.js";

/** Router for the signed-in employer's profile, documents, verification and vacancies. */
export const employerRouter = Router();

employerRouter.use(requireAuth);
employerRouter.use(requireRole("EMPLOYER"));

employerRouter.get("/dashboard", getDashboard);
employerRouter.get("/me", getMyEmployer);
employerRouter.get("/me/notification-preferences", getNotificationPreferences);
employerRouter.put("/me/notification-preferences", putNotificationPreferences);
employerRouter.put("/me", validate(businessSetupSchema), updateMyEmployer);
employerRouter.post("/me/documents", uploadSingleFile, addEmployerDocument);
employerRouter.get(
  "/me/documents/:id/url",
  validate(employerDocumentParamSchema, "params"),
  getDocumentUrl,
);
employerRouter.delete("/me/documents/:id", removeEmployerDocument);
employerRouter.post("/me/verification/submit", submitVerification);
employerRouter.use("/applications", applicantsRouter);
employerRouter.use("/vacancies", employerVacancyRouter);
