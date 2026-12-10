import type { RequestHandler } from "express";

import type { ActiveRole, Role } from "../generated/prisma/enums.js";
import { ForbiddenError, UnauthenticatedError } from "../lib/errors.js";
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
  }
}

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
      session.user.disabledAt !== null
    ) {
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

export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.auth) {
    next(new UnauthenticatedError());
    return;
  }
  next();
};

export const requireVerifiedEmail: RequestHandler = (req, _res, next) => {
  if (!req.auth) {
    next(new UnauthenticatedError());
    return;
  }
  if (req.auth.user.emailVerifiedAt === null) {
    next(new ForbiddenError("Verify your email address to continue."));
    return;
  }
  next();
};

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new UnauthenticatedError());
      return;
    }
    const activeRole = req.auth.activeRole;
    if (!roles.includes(activeRole)) {
      next(new ForbiddenError());
      return;
    }
    next();
  };
}
