import type { RequestHandler } from "express";

import { NotFoundError } from "../../lib/errors.js";
import { readFileToken } from "../../lib/file-token.js";
import { prisma } from "../../lib/prisma.js";
import { fileStorage } from "../../lib/storage.js";

/**
 * Streams a stored document inline when the signed token is valid. Any altered, expired or
 * unknown token is reported as a plain 404 so the endpoint never reveals why it failed.
 */
export const serveFile: RequestHandler = async (req, res) => {
  const payload = readFileToken(String(req.params.token));
  if (!payload) {
    throw new NotFoundError("File not found.");
  }

  const document = await prisma.document.findUnique({ where: { id: payload.documentId } });
  if (!document || document.ownerUserId !== payload.ownerUserId || !document.storageKey) {
    throw new NotFoundError("File not found.");
  }

  const file = await fileStorage.readFile(document.storageKey);
  const safeName = document.name.replace(/["\\\r\n]/g, "_");
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
  res.status(200).send(file.buffer);
};
