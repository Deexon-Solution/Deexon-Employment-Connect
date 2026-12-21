import { randomBytes, timingSafeEqual } from "node:crypto";

import type { RequestHandler, Response } from "express";

import { env } from "../config/env.js";
import { CsrfInvalidError, CsrfMissingError, ForbiddenError } from "../lib/errors.js";
import { CSRF_COOKIE, csrfCookieOptions, readSessionToken } from "../modules/auth/session.js";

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

/** Picks the CSRF error for a request, or returns undefined when the token checks out. */
function csrfProblem(cookieValue: unknown, headerValue: string | undefined, hasSession: boolean) {
  if (cookieValue === undefined && headerValue === undefined) {
    // Guests may sign in or register without a token; signed-in requests must carry one.
    return hasSession ? new CsrfMissingError() : undefined;
  }
  if (typeof cookieValue !== "string" || !headerValue) {
    return new CsrfMissingError();
  }
  return tokensMatch(cookieValue, headerValue) ? undefined : new CsrfInvalidError();
}

/** Rejects unsafe requests with a foreign origin or a missing or mismatched CSRF token. */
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

  const hasSession = readSessionToken(req) !== undefined;
  next(csrfProblem(req.cookies?.[CSRF_COOKIE], req.get("x-csrf-token"), hasSession));
};
