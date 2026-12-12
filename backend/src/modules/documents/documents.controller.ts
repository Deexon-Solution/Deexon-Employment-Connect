import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  addSeekerDocument as addSeekerDocumentService,
  getSeekerDocumentUrl as getSeekerDocumentUrlService,
  listSeekerDocuments as listSeekerDocumentsService,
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

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

/** Validates a multipart body against a Zod schema, converting failures to a 422. */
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

/** Converts Zod issues into the shared field-keyed details object. */
function toDetails(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "body";
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

/** Lists the signed-in seeker's CV and certificate documents. */
export const listSeekerDocuments: RequestHandler = async (req, res) => {
  res.status(200).json(await listSeekerDocumentsService(authUserId(req)));
};

/** Stores one uploaded seeker document and returns its metadata. */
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

/** Deletes one of the signed-in seeker's documents. */
export const removeSeekerDocument: RequestHandler = async (req, res) => {
  await removeSeekerDocumentService(authUserId(req), String(req.params.id));
  res.status(204).end();
};

/** Returns a short-lived signed URL for one of the seeker's documents. */
export const getSeekerDocumentUrl: RequestHandler = async (req, res) => {
  const result = await getSeekerDocumentUrlService(authUserId(req), String(req.params.id));
  res.status(200).json(result);
};
