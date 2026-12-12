import type { CookieOptions, Request } from "express";

import type { ActiveRole } from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { createRawToken, hashToken } from "../../lib/tokens.js";
import { userInclude } from "./serialization.js";

/** Name of the HTTP-only session cookie. */
export const SESSION_COOKIE = "dx_session";
/** Name of the JavaScript-readable CSRF cookie. */
export const CSRF_COOKIE = "dx_csrf";
/** Session lifetime, refreshed on use. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REFRESH_AFTER_MS = 24 * 60 * 60 * 1000;

/** Shared cookie flags for session and CSRF cookies. */
function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

/** Cookie options for the long-lived session cookie. */
export function sessionCookieOptions(): CookieOptions {
  return { ...baseCookieOptions(), maxAge: SESSION_TTL_MS };
}

/** Cookie options for the JavaScript-readable CSRF cookie. */
export function csrfCookieOptions(): CookieOptions {
  return { ...baseCookieOptions(), httpOnly: false, maxAge: SESSION_TTL_MS };
}

/** Reads the raw session token from the request cookies when present. */
export function readSessionToken(req: Request): string | undefined {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  return typeof token === "string" && token.length > 0 ? token : undefined;
}

/** Creates a session row for the user and returns the raw token to set as a cookie. */
export async function createSession(input: {
  userId: string;
  activeRole: ActiveRole;
  userAgent?: string | undefined;
  ip?: string | undefined;
}): Promise<string> {
  const token = createRawToken();
  await prisma.session.create({
    data: {
      userId: input.userId,
      activeRole: input.activeRole,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      lastSeenAt: new Date(),
      userAgent: input.userAgent ?? null,
      ip: input.ip ?? null,
    },
  });
  return token;
}

/** Loads a session and its user by the hash of the supplied raw token. */
export async function findSessionByToken(token: string) {
  return prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: userInclude } },
  });
}

/** Extends a session's expiry when it was last seen more than a day ago; returns whether it did. */
export async function refreshSessionIfStale(session: {
  id: string;
  lastSeenAt: Date | null;
}): Promise<boolean> {
  const now = Date.now();
  if (session.lastSeenAt && now - session.lastSeenAt.getTime() < REFRESH_AFTER_MS) {
    return false;
  }
  await prisma.session.update({
    where: { id: session.id },
    data: { lastSeenAt: new Date(now), expiresAt: new Date(now + SESSION_TTL_MS) },
  });
  return true;
}
