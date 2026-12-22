import { Router } from "express";

import { authRouter } from "../../modules/auth/auth.routes.js";
import { employerRouter } from "../../modules/employer/employer.routes.js";
import { healthRouter } from "../../modules/health/health.routes.js";
import { meRouter } from "../../modules/me/me.routes.js";
import { documentsRouter } from "../../modules/documents/documents.routes.js";
import { publicVacancyRouter } from "../../modules/vacancy/public.routes.js";
import { filesRouter } from "../../modules/files/files.routes.js";
import { applicationRouter } from "../../modules/application/application.routes.js";
import { seekerApplicationRouter } from "../../modules/application/application.routes.js";
import { seekerProfileRouter } from "../../modules/seeker/seeker.routes.js";
import { educationRouter } from "../../modules/education/education.routes.js";
import { experienceRouter } from "../../modules/experience/experience.routes.js";
import { seekerReviewRouter } from "../../modules/reviews/reviews.routes.js";
import { employerReviewRouter } from "../../modules/reviews/employer-reviews.routes.js";
import { reportsRouter } from "../../modules/reports/reports.routes.js";
import { adminRouter } from "../../modules/admin/admin.routes.js";
import { contactRouter } from "../../modules/contact/contact.routes.js";
import {
  notificationPreferencesRouter,
  notificationsRouter,
} from "../../modules/seeker/seeker-notifications.routes.js";
import {
  matchesRouter,
  savedVacanciesRouter,
  savedVacancyIdsRouter,
} from "../../modules/seeker/seeker-vacancies.routes.js";

/** Mounts every `/v1` router. */
export const v1Router = Router();

v1Router.use("/health", healthRouter);
v1Router.use("/auth", authRouter);
v1Router.use("/me", meRouter);
v1Router.use("/me/applications", seekerApplicationRouter);
v1Router.use("/applications", applicationRouter);
v1Router.use("/me/documents", documentsRouter);
v1Router.use("/me/seeker-profile", seekerProfileRouter);
v1Router.use("/me/education", educationRouter);
v1Router.use("/me/experience", experienceRouter);
v1Router.use("/me/reviews", seekerReviewRouter);
v1Router.use("/me/saved-vacancies", savedVacanciesRouter);
v1Router.use("/me/saved-vacancy-ids", savedVacancyIdsRouter);
v1Router.use("/me/matches", matchesRouter);
v1Router.use("/me/notifications", notificationsRouter);
v1Router.use("/me/notification-preferences", notificationPreferencesRouter);
v1Router.use("/employer", employerRouter);
v1Router.use("/employer/reviews", employerReviewRouter);
v1Router.use("/admin", adminRouter);
v1Router.use("/files", filesRouter);
v1Router.use("/", reportsRouter);
v1Router.use("/", contactRouter);
v1Router.use("/", publicVacancyRouter);
