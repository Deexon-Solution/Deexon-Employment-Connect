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

export const v1Router = Router();

v1Router.use("/health", healthRouter);
v1Router.use("/auth", authRouter);
v1Router.use("/me", meRouter);
v1Router.use("/me/applications", seekerApplicationRouter);
v1Router.use("/applications", applicationRouter);
v1Router.use("/me/documents", documentsRouter);
v1Router.use("/employer", employerRouter);
v1Router.use("/files", filesRouter);
v1Router.use("/", publicVacancyRouter);
