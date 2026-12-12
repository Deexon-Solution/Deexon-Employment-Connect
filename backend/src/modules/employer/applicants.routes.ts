import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import {
  listApplicants,
  getApplicant,
  moveApplication,
  scheduleInterview,
  markInterviewCompleted,
  makeOffer,
  listOffers,
  confirmPlacementAsEmployer,
  listPlacements,
} from "./applicants.controller.js";
import { listInterviews } from "./interviews.service.js";
import {
  employerApplicantQuerySchema,
  interviewSchema,
  moveApplicationSchema,
  offerSchema,
} from "./applicants.schemas.js";

/** Router for employer applicant, interview, offer and placement actions. */
export const applicantsRouter = Router();

applicantsRouter.use(requireAuth);
applicantsRouter.use(requireRole("EMPLOYER"));

applicantsRouter.get("/", validate(employerApplicantQuerySchema, "query"), listApplicants);
applicantsRouter.get("/interviews", listInterviews);
applicantsRouter.get("/offers", listOffers);
applicantsRouter.get("/placements", listPlacements);
applicantsRouter.get("/:id", getApplicant);
applicantsRouter.patch("/:id/status", validate(moveApplicationSchema), moveApplication);
applicantsRouter.put("/:id/interview", validate(interviewSchema), scheduleInterview);
applicantsRouter.post("/:id/interview/complete", markInterviewCompleted);
applicantsRouter.post("/:id/offer", validate(offerSchema), makeOffer);
applicantsRouter.post("/:id/placement/confirm", confirmPlacementAsEmployer);
