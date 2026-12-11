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

export const getMyEmployer: RequestHandler = async (req, res) => {
  res.status(200).json(await getMyEmployerService(authUserId(req)));
};

export const updateMyEmployer: RequestHandler = async (req, res) => {
  const input = parseBody(businessSetupSchema, req.body);
  res.status(200).json(await updateMyEmployerService(authUserId(req), input));
};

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

export const removeEmployerDocument: RequestHandler = async (req, res) => {
  const profile = await removeEmployerDocumentService(authUserId(req), String(req.params.id));
  res.status(200).json(profile);
};

export const getDocumentUrl: RequestHandler = async (req, res) => {
  const result = await getDocumentUrlService(authUserId(req), String(req.params.id));
  res.status(200).json(result);
};

export const submitVerification: RequestHandler = async (req, res) => {
  res.status(200).json(await submitVerificationService(authUserId(req)));
};
