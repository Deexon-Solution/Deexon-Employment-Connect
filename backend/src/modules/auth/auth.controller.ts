import type { Request, RequestHandler } from "express";

import {
  SESSION_COOKIE,
  createSession,
  readSessionToken,
  sessionCookieOptions,
} from "./session.js";
import { hashToken } from "../../lib/tokens.js";
import { prisma } from "../../lib/prisma.js";
import { issueCsrfToken } from "../../middleware/csrf.js";
import { registerUser } from "./auth-registration.service.js";
import { signInUser } from "./auth-sessions.service.js";
import { serializeUser } from "./serialization.js";

/** Creates a session for the user and returns its raw token. */
async function startSession(
  req: Request,
  userId: string,
  activeRole: "SEEKER" | "EMPLOYER" | "ADMIN",
) {
  return createSession({
    userId,
    activeRole,
    userAgent: req.get("user-agent"),
    ip: req.ip,
  });
}

/** Revokes the session this browser already holds, if any, before a new one starts. */
async function retireCurrentSession(req: Request) {
  const token = readSessionToken(req);
  if (!token) {
    return;
  }
  await prisma.session.updateMany({
    where: { tokenHash: hashToken(token), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/** Registers a user, starts a session and returns the serialized user. */
export const register: RequestHandler = async (req, res) => {
  const user = await registerUser(req.body);
  await retireCurrentSession(req);
  const activeRole = user.activeRole.toUpperCase() as "SEEKER" | "EMPLOYER" | "ADMIN";
  const token = await startSession(req, user.id, activeRole);
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
  res.status(201).json({ user });
};

/** Signs a user in and starts a new session. */
export const signIn: RequestHandler = async (req, res) => {
  const user = await signInUser(req.body);
  await retireCurrentSession(req);
  const token = await startSession(req, user.id, user.activeRole);
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
  res.status(200).json({ user: serializeUser(user) });
};

/** Revokes the current session and clears the cookie. */
export const signOut: RequestHandler = async (req, res) => {
  if (req.auth) {
    await prisma.session.updateMany({
      where: { id: req.auth.session.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } else {
    await retireCurrentSession(req);
  }
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.status(200).json({ ok: true });
};

/** Returns the signed-in user, or null for a guest. */
export const getSession: RequestHandler = (req, res) => {
  res.status(200).json({ user: req.auth ? serializeUser(req.auth.user) : null });
};

/** Issues a CSRF token cookie for the client to echo on unsafe requests. */
export const getCsrfToken: RequestHandler = (_req, res) => {
  const csrfToken = issueCsrfToken(res);
  res.status(200).json({ ok: true, csrfToken });
};
