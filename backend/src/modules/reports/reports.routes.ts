import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import { reportListing, reportReview } from "./reports.controller.js";

/** Router for moderation reports on reviews and listings. */
export const reportsRouter = Router();

reportsRouter.post("/reviews/:reviewId/reports", requireAuth, reportReview);
reportsRouter.post("/vacancies/:jobId/reports", requireAuth, reportListing);
