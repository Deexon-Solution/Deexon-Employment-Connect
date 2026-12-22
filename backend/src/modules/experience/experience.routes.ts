import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import {
  addExperience,
  listExperience,
  removeExperience,
  updateExperience,
} from "./experience.controller.js";
import { experienceEntrySchema, experienceParamSchema } from "./experience.schemas.js";

/** Router for the signed-in seeker's experience history (`/v1/me/experience`). */
export const experienceRouter = Router();

experienceRouter.use(requireAuth);
experienceRouter.get("/", listExperience);
experienceRouter.post("/", validate(experienceEntrySchema), addExperience);
experienceRouter.patch(
  "/:id",
  validate(experienceParamSchema, "params"),
  validate(experienceEntrySchema),
  updateExperience,
);
experienceRouter.delete("/:id", validate(experienceParamSchema, "params"), removeExperience);
