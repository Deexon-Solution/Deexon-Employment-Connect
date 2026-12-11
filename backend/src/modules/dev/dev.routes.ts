import { Router } from "express";

import { moderateJob, reviewEmployer } from "./dev.controller.js";

/**
 * Development-only moderation router. It is mounted only when `NODE_ENV` is not production so the
 * demo can simulate admin decisions without exposing these shortcuts in production.
 */
export const devRouter = Router();

devRouter.post("/employers/:id/verification", reviewEmployer);
devRouter.post("/vacancies/:id/moderation", moderateJob);
