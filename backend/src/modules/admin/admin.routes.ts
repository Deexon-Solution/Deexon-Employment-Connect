import { Router } from "express";

import { requireAuth, requireRole } from "../../middleware/auth.js";
import {
  listEmployers,
  getEmployer,
  approveEmployerHandler,
  requestEmployerChangesHandler,
  rejectEmployerHandler,
  suspendEmployerHandler,
  reinstateEmployerHandler,
} from "./admin-verification.controller.js";
import {
  listJobs,
  getJob,
  publishJobHandler,
  requestJobChangesHandler,
  rejectJobHandler,
  takeDownJobHandler,
} from "./admin-moderation.controller.js";
import {
  listReviewReports,
  listListingReports,
  resolveReviewReport,
  dismissReviewReport,
  resolveListingReport,
  dismissListingReport,
} from "./admin-reports.controller.js";
import { listUsers, disableUserHandler, enableUserHandler } from "./admin-users.controller.js";
import { getDashboard } from "./admin-dashboard.controller.js";
import {
  exportApplicationsHandler,
  exportPlacementsHandler,
  exportAdminActionsHandler,
} from "./admin-exports.controller.js";

/** Router for the admin console. Every route requires the ADMIN active role. */
export const adminRouter = Router();

adminRouter.use(requireAuth);
adminRouter.use(requireRole("ADMIN"));

/** Employer verification queue and decisions. */
adminRouter.get("/employers", listEmployers);
adminRouter.get("/employers/:id", getEmployer);
adminRouter.post("/employers/:id/verify", approveEmployerHandler);
adminRouter.post("/employers/:id/changes-requested", requestEmployerChangesHandler);
adminRouter.post("/employers/:id/reject", rejectEmployerHandler);
adminRouter.post("/employers/:id/suspend", suspendEmployerHandler);
adminRouter.post("/employers/:id/reinstate", reinstateEmployerHandler);

/** Job moderation queue and decisions. */
adminRouter.get("/jobs", listJobs);
adminRouter.get("/jobs/:id", getJob);
adminRouter.post("/jobs/:id/publish", publishJobHandler);
adminRouter.post("/jobs/:id/changes-requested", requestJobChangesHandler);
adminRouter.post("/jobs/:id/reject", rejectJobHandler);
adminRouter.post("/jobs/:id/take-down", takeDownJobHandler);

/** Reports queue and resolution. */
adminRouter.get("/reports/reviews", listReviewReports);
adminRouter.get("/reports/listings", listListingReports);
adminRouter.post("/reports/reviews/:id/resolve", resolveReviewReport);
adminRouter.post("/reports/reviews/:id/dismiss", dismissReviewReport);
adminRouter.post("/reports/listings/:id/resolve", resolveListingReport);
adminRouter.post("/reports/listings/:id/dismiss", dismissListingReport);

/** Dashboard and users. */
adminRouter.get("/dashboard", getDashboard);
adminRouter.get("/users", listUsers);
adminRouter.post("/users/:id/disable", disableUserHandler);
adminRouter.post("/users/:id/enable", enableUserHandler);

/** Exports. */
adminRouter.get("/exports/applications", exportApplicationsHandler);
adminRouter.get("/exports/placements", exportPlacementsHandler);
adminRouter.get("/exports/admin-actions", exportAdminActionsHandler);
