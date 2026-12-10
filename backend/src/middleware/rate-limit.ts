import { rateLimit, ipKeyGenerator } from "express-rate-limit";

import { env } from "../config/env.js";
import { RateLimitedError } from "../lib/errors.js";

const WINDOW_MS = 60 * 1000;
const LIMIT = 10;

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

export const loginLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: LIMIT,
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

export const registerLimiter = limiter();
export const resendLimiter = limiter();
export const forgotPasswordLimiter = limiter();
