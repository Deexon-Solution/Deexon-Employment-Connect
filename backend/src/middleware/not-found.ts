import type { RequestHandler } from "express";

import { NotFoundError } from "../lib/errors.js";

/** Turns any unmatched route into the shared 404 error. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.path} not found.`));
};
