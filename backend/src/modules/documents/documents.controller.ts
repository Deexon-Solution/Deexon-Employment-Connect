import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  addSeekerDocument as addSeekerDocumentService,
  getSeekerDocumentUrl as getSeekerDocumentUrlService,
  removeSeekerDocument as removeSeekerDocumentService,
} from "./documents.service.js";
import { seekerDocumentMetaSchema } from "./documents.schemas.js";

type MultipartFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

type MultipartRequest = Request & { file?: MultipartFile };

function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError("The request is invalid.", toDetails(error));
    }
    throw error;
  }
}

function toDetails(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "body";
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

export const addSeekerDocument: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const file = (req as MultipartRequest).file;
  if (!file) {
    throw new ValidationError("Upload a file.", { file: ["Upload a single file up to 5 MB."] });
  }
  const meta = parseBody(seekerDocumentMetaSchema, req.body);
  const document = await addSeekerDocumentService(
    userId,
    {
      filename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      buffer: file.buffer,
    },
    meta,
  );
  res.status(201).json(document);
};

export const removeSeekerDocument: RequestHandler = async (req, res) => {
  await removeSeekerDocumentService(authUserId(req), String(req.params.id));
  res.status(204).end();
};

export const getSeekerDocumentUrl: RequestHandler = async (req, res) => {
  const result = await getSeekerDocumentUrlService(authUserId(req), String(req.params.id));
  res.status(200).json(result);
};
