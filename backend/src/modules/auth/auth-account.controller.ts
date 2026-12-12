import type { Request, RequestHandler } from "express";

import {
  changeUserPassword,
  confirmEmailVerification,
  confirmPasswordReset,
  requestPasswordReset,
  resendVerificationEmail,
} from "./auth-tokens.service.js";
import { addUserRole, switchActiveRole } from "./auth-sessions.service.js";
import { UnauthenticatedError } from "../../lib/errors.js";
import { serializeUser } from "./serialization.js";

/** Returns the loaded auth context or throws when the session is missing. */
function authContext(req: Request) {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth;
}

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
