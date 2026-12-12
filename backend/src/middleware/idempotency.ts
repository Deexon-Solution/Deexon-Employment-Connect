import type { RequestHandler, Response } from "express";
import { createHash } from "node:crypto";

import type { InputJsonValue } from "@prisma/client/runtime/client.js";

import { IdempotencyConflictError } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";

const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;

type StoredResponse = {
  status: number;
  headers?: Record<string, string>;
  body: unknown;
};

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** Hashes a request body so a reused key can be matched to the same request. */
function hashBody(body: unknown): string {
  const payload = body === undefined || body === null ? "" : JSON.stringify(body);
  return createHash("sha256").update(payload).digest("hex");
}

/** Writes a previously stored response back to the client. */
function replay(res: Response, stored: StoredResponse): void {
  res.status(stored.status);
  if (stored.headers) {
    for (const [name, value] of Object.entries(stored.headers)) {
      res.setHeader(name, value);
    }
  }
  res.json(stored.body);
}

/**
 * Replays a stored response for a repeated `Idempotency-Key` and records the response of a new one.
 * Skips safe methods, anonymous writes and multipart bodies; keys expire after 24 hours.
 */
export const idempotency: RequestHandler = async (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const key = req.header("idempotency-key");
  const contentType = req.get("content-type") ?? "";
  const userId = req.auth?.user.id;
  if (!key || !userId || contentType.startsWith("multipart/")) {
    next();
    return;
  }

  const bodyHash = hashBody(req.body);
  const method = req.method;
  const path = req.path;

  const existing = await prisma.idempotencyKey.findUnique({ where: { key } });
  if (existing && existing.expiresAt > new Date()) {
    const isSameRequest =
      existing.userId === userId &&
      existing.bodyHash === bodyHash &&
      existing.method === method &&
      existing.path === path;
    if (isSameRequest) {
      replay(res, existing.response as StoredResponse);
      return;
    }
    next(new IdempotencyConflictError());
    return;
  }
  if (existing) {
    await prisma.idempotencyKey.delete({ where: { key } });
  }

  let statusCode = 200;
  const originalJson = res.json.bind(res);
  const originalStatus = res.status.bind(res);

  res.status = ((code: number) => {
    statusCode = code;
    return originalStatus(code);
  }) as Response["status"];

  res.json = ((body: unknown) => {
    if (statusCode >= 400) {
      return originalJson(body);
    }
    const stored: StoredResponse = { status: statusCode, headers: {}, body };
    prisma.idempotencyKey
      .create({
        data: {
          key,
          userId,
          method,
          path,
          bodyHash,
          response: stored as unknown as InputJsonValue,
          expiresAt: new Date(Date.now() + IDEMPOTENCY_TTL_MS),
        },
      })
      .then(() => {
        originalJson(body);
      })
      .catch((error: unknown) => {
        next(error);
      });
    return res;
  }) as Response["json"];

  next();
};
