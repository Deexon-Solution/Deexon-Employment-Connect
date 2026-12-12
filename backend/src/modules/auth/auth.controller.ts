import type { Request, RequestHandler } from "express";

import {
  SESSION_COOKIE,
  createSession,
  readSessionToken,
  sessionCookieOptions,
} from "./session.js";
import { hashToken } from "../../lib/tokens.js";
import { prisma } from "../../lib/prisma.js";
import { UnauthenticatedError } from "../../lib/errors.js";
import { issueCsrfToken } from "../../middleware/csrf.js";
import { registerUser } from "./auth-registration.service.js";
import { addUserRole, signInUser, switchActiveRole } from "./auth-sessions.service.js";
import {
  changeUserPassword,
  confirmEmailVerification,
  confirmPasswordReset,
  requestPasswordReset,
  resendVerificationEmail,
} from "./auth-tokens.service.js";
import { serializeUser } from "./serialization.js";

/** Returns the loaded auth context or throws when the session is missing. */
function authContext(req: Request) {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth;
}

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

/** Registers a user, starts a session and returns the serialized user. */
export const register: RequestHandler = async (req, res) => {
  const user = await registerUser(req.body);
  const activeRole = user.activeRole.toUpperCase() as "SEEKER" | "EMPLOYER" | "ADMIN";
  const token = await startSession(req, user.id, activeRole);
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions());
  res.status(201).json({ user });
};

/** Signs a user in and starts a new session. */
export const signIn: RequestHandler = async (req, res) => {
  const user = await signInUser(req.body);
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
    const token = readSessionToken(req);
    if (token) {
      await prisma.session.updateMany({
        where: { tokenHash: hashToken(token), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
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

/** Confirms an email verification token and returns the refreshed user. */
export const verifyEmail: RequestHandler = async (req, res) => {
  const user = await confirmEmailVerification(req.body.token);
  res.status(200).json({ ok: true, user: serializeUser(user) });
};

/** Sends a fresh verification email when the account exists. */
export const resendVerification: RequestHandler = async (req, res) => {
  await resendVerificationEmail({
    email: req.body.email,
    userId: req.auth?.user.id,
  });
  res.status(202).json({ ok: true });
};

/** Requests a password-reset email without revealing whether the account exists. */
export const requestReset: RequestHandler = async (req, res) => {
  await requestPasswordReset(req.body);
  res.status(202).json({ ok: true });
};

/** Confirms a password-reset token and stores the new password. */
export const resetPassword: RequestHandler = async (req, res) => {
  await confirmPasswordReset({
    token: req.body.token,
    newPassword: req.body.newPassword ?? req.body.password,
  });
  res.status(200).json({ ok: true });
};

/** Changes the signed-in user's password and revokes their other sessions. */
export const changePassword: RequestHandler = async (req, res) => {
  const auth = authContext(req);
  await changeUserPassword({
    userId: auth.user.id,
    currentSessionId: auth.session.id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });
  res.status(200).json({ ok: true });
};

/** Switches the account's active role and updates the current session. */
export const setActiveRole: RequestHandler = async (req, res) => {
  const auth = authContext(req);
  const user = await switchActiveRole({
    userId: auth.user.id,
    sessionId: auth.session.id,
    role: req.body.role,
  });
  res.status(200).json({ user: serializeUser(user) });
};

/** Adds a seeker or employer role and creates the matching profile row. */
export const addRole: RequestHandler = async (req, res) => {
  const auth = authContext(req);
  await addUserRole({
    userId: auth.user.id,
    role: req.body.role,
    fullName: req.body.fullName,
    businessName: req.body.businessName,
  });
  res.status(200).json({ ok: true });
};
