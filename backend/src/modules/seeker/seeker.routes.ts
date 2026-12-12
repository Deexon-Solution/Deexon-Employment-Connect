import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import {
  getProfileCompleteness,
  getSeekerProfile,
  updateSeekerProfile,
} from "./seeker.controller.js";

/** Router for the signed-in seeker's profile and completeness. */
export const seekerProfileRouter = Router();

seekerProfileRouter.use(requireAuth);
seekerProfileRouter.get("/", getSeekerProfile);
seekerProfileRouter.get("/completeness", getProfileCompleteness);
seekerProfileRouter.patch("/", updateSeekerProfile);
