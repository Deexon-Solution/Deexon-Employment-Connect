import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import {
  makeCreateReview,
  makeListMyReviews,
  makeListReviewablePlacements,
} from "./reviews.controller.js";

/** Router for the signed-in employer's reviews of workers. */
export const employerReviewRouter = Router();

employerReviewRouter.use(requireAuth);
employerReviewRouter.use(requireRole("EMPLOYER"));
employerReviewRouter.get("/reviewable-placements", makeListReviewablePlacements("EMPLOYER"));
employerReviewRouter.post("/", makeCreateReview("EMPLOYER"));
employerReviewRouter.get("/", makeListMyReviews("EMPLOYER"));
