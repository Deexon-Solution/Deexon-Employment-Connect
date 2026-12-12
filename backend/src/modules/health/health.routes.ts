import { Router } from "express";

import { getHealth } from "./health.controller.js";

/** Router for the database health check. */
export const healthRouter = Router();

healthRouter.get("/", getHealth);
