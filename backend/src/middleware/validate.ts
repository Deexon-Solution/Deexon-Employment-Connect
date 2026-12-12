import type { RequestHandler } from "express";
import type { ZodError, ZodType } from "zod";

import { ValidationError } from "../lib/errors.js";

export type RequestPart = "body" | "query" | "params";

/** Converts Zod issues into the shared field-keyed details object. */
function toDetails(error: ZodError, part: RequestPart): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : part;
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

/** Builds middleware that validates one request part against a Zod schema. */
export function validate<T>(schema: ZodType<T>, part: RequestPart = "body"): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      next(new ValidationError("The request is invalid.", toDetails(result.error, part)));
      return;
    }
    if (part === "body") {
      req.body = result.data;
    } else if (part === "params") {
      Object.assign(req.params, result.data as object);
    } else {
      res.locals.query = result.data;
    }
    next();
  };
}
