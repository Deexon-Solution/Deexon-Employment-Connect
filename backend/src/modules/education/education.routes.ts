import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import {
  addEducation,
  listEducation,
  removeEducation,
  updateEducation,
} from "./education.controller.js";
import { educationEntrySchema, educationParamSchema } from "./education.schemas.js";

/** Router for the signed-in seeker's education history (`/v1/me/education`). */
export const educationRouter = Router();

educationRouter.use(requireAuth);
educationRouter.get("/", listEducation);
educationRouter.post("/", validate(educationEntrySchema), addEducation);
educationRouter.patch(
  "/:id",
  validate(educationParamSchema, "params"),
  validate(educationEntrySchema),
  updateEducation,
);
educationRouter.delete("/:id", validate(educationParamSchema, "params"), removeEducation);
