import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { createReview, listReviewable, listReviews } from "./worker-reviews.controller.js";

/** Router for the signed-in employer's reviews of workers. */
export const employerReviewRouter = Router();

employerReviewRouter.use(requireAuth);
employerReviewRouter.use(requireRole("EMPLOYER"));
employerReviewRouter.get("/reviewable-placements", listReviewable);
employerReviewRouter.post("/", createReview);
employerReviewRouter.get("/", listReviews);
