import { createHmac, timingSafeEqual } from "node:crypto";

import { env } from "../config/env.js";

/** Lifetime of a signed document URL, kept short so links cannot be shared indefinitely. */
export const FILE_TOKEN_TTL_MS = 5 * 60 * 1000;

type FileTokenPayload = {
  documentId: string;
  ownerUserId: string;
  expiresAt: number;
};

function signingSecret(): string {
  return env.FILE_SIGNING_SECRET ?? env.SESSION_SECRET;
}

function signatureFor(encodedPayload: string): string {
  return createHmac("sha256", signingSecret()).update(encodedPayload).digest("base64url");
}

/**
 * Signs a short-lived token that grants read access to one document.
 * @returns the token and its ISO expiry timestamp for the API response.
 */
export function createFileToken(
  documentId: string,
  ownerUserId: string,
): { token: string; expiresAt: string } {
  const expiresAt = Date.now() + FILE_TOKEN_TTL_MS;
  const payload: FileTokenPayload = { documentId, ownerUserId, expiresAt };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return {
    token: `${encodedPayload}.${signatureFor(encodedPayload)}`,
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

/**
 * Verifies a document link token and returns its payload.
 * @returns the decoded payload, or null when the token is altered, malformed or expired.
 */
export function readFileToken(token: string): FileTokenPayload | null {
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) {
    return null;
  }
  const expected = signatureFor(encodedPayload);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as Partial<FileTokenPayload>;
    if (
      typeof payload.documentId !== "string" ||
      typeof payload.ownerUserId !== "string" ||
      typeof payload.expiresAt !== "number" ||
      payload.expiresAt <= Date.now()
    ) {
      return null;
    }
    return {
      documentId: payload.documentId,
      ownerUserId: payload.ownerUserId,
      expiresAt: payload.expiresAt,
    };
  } catch {
    return null;
  }
}
