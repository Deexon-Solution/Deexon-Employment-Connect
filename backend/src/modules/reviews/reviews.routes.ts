import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import {
  makeCreateReview,
  makeListMyReviews,
  makeListReviewablePlacements,
} from "./reviews.controller.js";

/** Router for the signed-in seeker's reviews of employers. */
export const seekerReviewRouter = Router();

seekerReviewRouter.use(requireAuth);
seekerReviewRouter.get("/reviewable-placements", makeListReviewablePlacements("SEEKER"));
seekerReviewRouter.post("/", makeCreateReview("SEEKER"));
seekerReviewRouter.get("/", makeListMyReviews("SEEKER"));
