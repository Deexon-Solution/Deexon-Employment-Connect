import type { RequestHandler } from "express";

import { getDashboardCounts } from "./admin-dashboard.service.js";

/** Returns admin dashboard counts and the oldest waiting item in each queue. */
export const getDashboard: RequestHandler = async (_req, res) => {
  res.status(200).json(await getDashboardCounts());
};
