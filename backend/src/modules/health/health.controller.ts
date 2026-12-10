import type { RequestHandler } from "express";

import { isDatabaseHealthy } from "./health.service.js";

export const getHealth: RequestHandler = async (_req, res) => {
  const healthy = await isDatabaseHealthy();
  if (!healthy) {
    res.status(503).json({ status: "error", db: "down" });
    return;
  }
  res.status(200).json({ status: "ok", db: "ok" });
};
