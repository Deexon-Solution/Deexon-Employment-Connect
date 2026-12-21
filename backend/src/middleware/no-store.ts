import type { RequestHandler } from "express";

/**
 * Tells browsers and proxies never to keep a copy of API responses. Many hold
 * private account data, and the website keeps its own short-lived cache.
 */
export const noStore: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
};
