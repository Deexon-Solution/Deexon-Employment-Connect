import type { ErrorRequestHandler } from "express";

import { env } from "../config/env.js";
import { AppError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";

/** Detects the Express body-parser error raised for malformed JSON. */
function isJsonSyntaxError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    (error as { type?: unknown }).type === "entity.parse.failed"
  );
}

/** Formats every failure into the shared error shape and hides internals in production. */
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const requestId = typeof res.locals.requestId === "string" ? res.locals.requestId : "unknown";

  if (isJsonSyntaxError(error)) {
    res.status(422).json({
      code: "VALIDATION_ERROR",
      message: "The JSON body is malformed.",
      requestId,
      details: { body: ["The JSON body is malformed."] },
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.status).json({
      code: error.code,
      message: error.message,
      requestId,
      ...(error.details ? { details: error.details } : {}),
    });
    return;
  }

  logger.error(
    { requestId, err: error, method: req.method, path: req.path },
    "unhandled request error",
  );

  const message =
    env.NODE_ENV === "production"
      ? "Something went wrong. Please try again later."
      : error instanceof Error
        ? error.message
        : "Unexpected error.";

  res.status(500).json({ code: "INTERNAL", message, requestId });
};
