import type { ErrorRequestHandler } from "express";

import { env } from "../config/env.js";
import { AppError, ConflictError } from "../lib/errors.js";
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

/**
 * Detects Prisma's unique-constraint error (code P2002): two requests created the same record,
 * for example a double-clicked review. It is a conflict, not a server fault.
 */
function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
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

  if (isUniqueConstraintError(error)) {
    const conflict = new ConflictError("This was already saved. Refresh to see the latest.");
    res.status(conflict.status).json({ code: conflict.code, message: conflict.message, requestId });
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
