import { Router } from "express";

import { requireAuth, requireRole, requireVerifiedEmail } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import {
  acceptOffer,
  apply as applySeeker,
  confirmPlacement,
  declineOffer,
  getApplication,
  listApplications,
  withdraw,
} from "./application.controller.js";
import {
  acceptOfferParamSchema,
  applySchema,
  applicationIdParamSchema,
  applicationQuerySchema,
  confirmPlacementParamSchema,
  declineOfferParamSchema,
  withdrawParamSchema,
} from "./application.schemas.js";

export const applicationRouter = Router();

/** A signed-in, email-verified seeker applies to a vacancy. */
applicationRouter.post(
  "/",
  requireAuth,
  requireRole("SEEKER"),
  requireVerifiedEmail,
  validate(applySchema),
  applySeeker,
);

export const seekerApplicationRouter = Router();

seekerApplicationRouter.use(requireAuth);
seekerApplicationRouter.use(requireRole("SEEKER"));

seekerApplicationRouter.get("/", validate(applicationQuerySchema, "query"), listApplications);
seekerApplicationRouter.get("/:id", validate(applicationIdParamSchema, "params"), getApplication);
seekerApplicationRouter.post("/:id/withdraw", validate(withdrawParamSchema, "params"), withdraw);
seekerApplicationRouter.post(
  "/:id/offer/accept",
  validate(acceptOfferParamSchema, "params"),
  acceptOffer,
);
seekerApplicationRouter.post(
  "/:id/offer/decline",
  validate(declineOfferParamSchema, "params"),
  declineOffer,
);
seekerApplicationRouter.post(
  "/:id/placement/confirm",
  validate(confirmPlacementParamSchema, "params"),
  confirmPlacement,
);
