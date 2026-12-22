import type { RequestHandler } from "express";

import type { ActiveRole, Role } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";
import {
  EmailNotVerifiedError,
  RoleNotAllowedError,
  SessionExpiredError,
  UnauthenticatedError,
} from "../lib/errors.js";
import {
  SESSION_COOKIE,
  findSessionByToken,
  readSessionToken,
  refreshSessionIfStale,
  sessionCookieOptions,
} from "../modules/auth/session.js";

type SessionRecord = NonNullable<Awaited<ReturnType<typeof findSessionByToken>>>;

export type AuthContext = {
  session: SessionRecord;
  user: SessionRecord["user"];
  activeRole: ActiveRole;
};

declare module "express-serve-static-core" {
  interface Request {
    auth?: AuthContext;
    user?: SessionRecord["user"];
    session?: SessionRecord;
    activeRole?: ActiveRole;
    /** True when a session cookie was sent but no longer maps to a valid session. */
    sessionExpired?: boolean;
  }
}

/** Resolves the session cookie into `req.auth` and clears cookies for stale sessions. */
export const loadSession: RequestHandler = async (req, res, next) => {
  try {
    const token = readSessionToken(req);
    if (!token) {
      next();
      return;
    }

    const session = await findSessionByToken(token);
    const now = new Date();
    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= now ||
      session.user.disabledAt !== null ||
      // Accounts must verify their email before they can use a session.
      session.user.emailVerifiedAt === null
    ) {
      req.sessionExpired = true;
      res.clearCookie(SESSION_COOKIE, { path: "/" });
      next();
      return;
    }

    if (await refreshSessionIfStale(session)) {
      res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
    }

    req.auth = { session, user: session.user, activeRole: session.activeRole };
    req.user = session.user;
    req.session = session;
    req.activeRole = session.activeRole;
    next();
  } catch (error) {
    next(error);
  }
};

function rejectMissingSession(req: { sessionExpired?: boolean }, next: (error?: unknown) => void) {
  next(req.sessionExpired ? new SessionExpiredError() : new UnauthenticatedError());
}

/** Rejects the request unless a valid session was loaded. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.auth) {
    rejectMissingSession(req, next);
    return;
  }
  next();
};

/** Rejects the request unless the signed-in user has verified their email. */
export const requireVerifiedEmail: RequestHandler = async (req, _res, next) => {
  if (!req.auth) {
    rejectMissingSession(req, next);
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: req.auth.user.id },
    select: { emailVerifiedAt: true },
  });
  if (user?.emailVerifiedAt === null) {
    next(new EmailNotVerifiedError());
    return;
  }
  next();
};

/** Builds middleware that only allows the listed active roles through. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      rejectMissingSession(req, next);
      return;
    }
    const activeRole = req.auth.activeRole;
    if (!roles.includes(activeRole)) {
      next(new RoleNotAllowedError());
      return;
    }
    next();
  };
}
