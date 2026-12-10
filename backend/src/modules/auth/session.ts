import type { CookieOptions, Request } from "express";

import type { ActiveRole } from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { createRawToken, hashToken } from "../../lib/tokens.js";
import { userInclude } from "./serialization.js";

export const SESSION_COOKIE = "dx_session";
export const CSRF_COOKIE = "dx_csrf";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REFRESH_AFTER_MS = 24 * 60 * 60 * 1000;

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export function sessionCookieOptions(): CookieOptions {
  return { ...baseCookieOptions(), maxAge: SESSION_TTL_MS };
}

export function csrfCookieOptions(): CookieOptions {
  return { ...baseCookieOptions(), httpOnly: false, maxAge: SESSION_TTL_MS };
}

export function readSessionToken(req: Request): string | undefined {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  return typeof token === "string" && token.length > 0 ? token : undefined;
}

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

export async function findSessionByToken(token: string) {
  return prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: userInclude } },
  });
}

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
