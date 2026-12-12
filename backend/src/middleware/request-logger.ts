import type { RequestHandler } from "express";

import { logger } from "../lib/logger.js";

// Log only the method, path and result. Headers and bodies may hold secrets.
/** Logs method, path, status and duration once each response finishes. */
export const requestLogger: RequestHandler = (req, res, next) => {
  const startedAt = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    logger.info(
      {
        requestId: res.locals.requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Math.round(durationMs),
      },
      "request completed",
    );
  });
  next();
};
