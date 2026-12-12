import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  addEmployerDocument as addEmployerDocumentService,
  addEmployerDocumentMetadata,
  getDocumentUrl as getDocumentUrlService,
} from "./employer-documents.service.js";
import {
  getMyEmployer as getMyEmployerService,
  removeEmployerDocument as removeEmployerDocumentService,
  submitVerification as submitVerificationService,
  updateMyEmployer as updateMyEmployerService,
} from "./employer.service.js";
import {
  businessSetupSchema,
  employerDocumentJsonSchema,
  employerDocumentMetaSchema,
} from "./employer.schemas.js";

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

/** Validates a request body against a Zod schema, converting failures to a 422. */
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

/** Returns the signed-in employer's profile. */
export const getMyEmployer: RequestHandler = async (req, res) => {
  res.status(200).json(await getMyEmployerService(authUserId(req)));
};

/** Updates the signed-in employer's business details. */
export const updateMyEmployer: RequestHandler = async (req, res) => {
  const input = parseBody(businessSetupSchema, req.body);
  res.status(200).json(await updateMyEmployerService(authUserId(req), input));
};

/** Adds an employer document from either a multipart file or metadata-only JSON. */
export const addEmployerDocument: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const file = (req as MultipartRequest).file;
  if (file) {
    const meta = parseBody(employerDocumentMetaSchema, req.body);
    const document = await addEmployerDocumentService(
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
    return;
  }
  const meta = parseBody(employerDocumentJsonSchema, req.body);
  res.status(201).json(await addEmployerDocumentMetadata(userId, meta));
};

/** Removes one of the employer's documents and returns the refreshed profile. */
export const removeEmployerDocument: RequestHandler = async (req, res) => {
  const profile = await removeEmployerDocumentService(authUserId(req), String(req.params.id));
  res.status(200).json(profile);
};

/** Returns a short-lived signed URL for one of the employer's documents. */
export const getDocumentUrl: RequestHandler = async (req, res) => {
  const result = await getDocumentUrlService(authUserId(req), String(req.params.id));
  res.status(200).json(result);
};

/** Submits the employer's verification request for review. */
export const submitVerification: RequestHandler = async (req, res) => {
  res.status(200).json(await submitVerificationService(authUserId(req)));
};
