import { randomBytes, timingSafeEqual } from "node:crypto";

import type { RequestHandler, Response } from "express";

import { env } from "../config/env.js";
import { ForbiddenError } from "../lib/errors.js";
import { CSRF_COOKIE, csrfCookieOptions } from "../modules/auth/session.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** Compares two token strings in constant time. */
function tokensMatch(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Issues a CSRF token cookie and returns the token for the client to echo back. */
export function issueCsrfToken(res: Response): string {
  const token = randomBytes(24).toString("base64url");
  res.cookie(CSRF_COOKIE, token, csrfCookieOptions());
  return token;
}

/** Rejects unsafe requests with a foreign origin or a mismatched CSRF token. */
export const csrfProtection: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get("origin");
  if (origin && origin !== env.FRONTEND_ORIGIN) {
    next(new ForbiddenError("This request did not come from the app."));
    return;
  }

  const cookieValue: unknown = req.cookies?.[CSRF_COOKIE];
  const headerValue = req.get("x-csrf-token");
  if (cookieValue !== undefined || headerValue !== undefined) {
    if (typeof cookieValue !== "string" || !headerValue || !tokensMatch(cookieValue, headerValue)) {
      next(new ForbiddenError("A valid CSRF token is required."));
      return;
    }
  }

  next();
};
