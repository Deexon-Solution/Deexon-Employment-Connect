import { rateLimit, ipKeyGenerator } from "express-rate-limit";

import { env } from "../config/env.js";
import { RateLimitedError } from "../lib/errors.js";

const WINDOW_MS = 60 * 1000;
const LIMIT = 10;

/** Builds an IP-based limiter that is disabled during tests. */
function limiter() {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit: LIMIT,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: () => env.NODE_ENV === "test",
    handler: (_req, _res, next) => {
      next(new RateLimitedError());
    },
  });
}

function clientIp(req: { ip?: string | undefined }): string {
  return ipKeyGenerator(req.ip ?? "");
}

/**
 * Rate limiter for failed sign-in attempts, keyed by IP address and email. Successful
 * sign-ins do not count, so switching between accounts never locks anyone out.
 */
export const loginLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: LIMIT,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  keyGenerator: (req) => {
    const email = String((req.body as { email?: unknown } | undefined)?.email ?? "").toLowerCase();
    return `${clientIp(req)}:${email}`;
  },
  handler: (_req, _res, next) => {
    next(new RateLimitedError());
  },
});

/** How many failed sign-ins one address may make a minute, across all emails. */
const LOGIN_PER_IP_LIMIT = 30;

/** Rate limiter for failed sign-ins from one address, so many emails cannot be tried at once. */
export const loginIpLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: LOGIN_PER_IP_LIMIT,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => env.NODE_ENV === "test",
  keyGenerator: (req) => clientIp(req),
  handler: (_req, _res, next) => {
    next(new RateLimitedError());
  },
});

/** Rate limiter for account registration. */
export const registerLimiter = limiter();
/** Rate limiter for resending verification emails. */
export const resendLimiter = limiter();
/** Rate limiter for password-reset requests. */
export const forgotPasswordLimiter = limiter();

/** Rate limiter for the public contact form, keyed by IP address. */
export const contactLimiter = limiter();
