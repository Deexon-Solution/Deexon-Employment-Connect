import { createHash, randomBytes } from "node:crypto";

/** How long an email verification link stays valid. */
export const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
/** How long a password reset link stays valid. */
export const RESET_TTL_MS = 60 * 60 * 1000;

/** Creates a cryptographically random, URL-safe token. */
export function createRawToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** Hashes a raw token so only the digest is persisted. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
