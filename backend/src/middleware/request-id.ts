import { randomUUID } from "node:crypto";

import type { RequestHandler } from "express";

/** Attaches a request id from the caller or a fresh UUID, and echoes it in the response header. */
export const requestId: RequestHandler = (req, res, next) => {
  const incoming = req.header("x-request-id");
  const id = incoming && incoming.length <= 200 ? incoming : randomUUID();
  res.locals.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};
