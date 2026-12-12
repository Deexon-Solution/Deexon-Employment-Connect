import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import type { EmployerVerificationStatus } from "../../generated/prisma/enums.js";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  approveEmployer,
  requestEmployerChanges,
  rejectEmployer,
} from "./admin-verify-employer.service.js";
import { suspendEmployer, reinstateEmployer } from "./admin-suspend-employer.service.js";
import {
  listEmployersForVerification,
  getEmployerForVerification,
} from "./admin-verification.service.js";
import {
  adminIdParamSchema,
  approveEmployerSchema,
  requestEmployerChangesSchema,
  rejectEmployerSchema,
  suspendEmployerSchema,
  reinstateEmployerSchema,
  adminListQuerySchema,
} from "./admin.schemas.js";

type Auth = { auth?: { user: { id: string } } };

/** Returns the signed-in admin's id or a validation error when unauthenticated. */
function adminUserId(req: Auth): string {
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
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.length ? issue.path.map(String).join(".") : "body";
        (details[key] ??= []).push(issue.message);
      }
      throw new ValidationError("The request is invalid.", details);
    }
    throw error;
  }
}

/** Validates route params and query against Zod schemas, converting failures to a 422. */
function parseParams<T>(schema: ZodType<T>, input: unknown): T {
  try {
    return schema.parse(input);
  } catch (error) {
    if (error instanceof ZodError) {
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.length ? issue.path.map(String).join(".") : "params";
        (details[key] ??= []).push(issue.message);
      }
      throw new ValidationError("The request is invalid.", details);
    }
    throw error;
  }
}

/** Lists employers awaiting verification, defaulting to PENDING, oldest submission first. */
export const listEmployers: RequestHandler = async (req, res) => {
  const query = parseBody(adminListQuerySchema, req.query);
  const result = await listEmployersForVerification({
    status: (query.status ?? undefined) as EmployerVerificationStatus | undefined,
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};

/** Returns one employer's verification profile, documents and decision history. */
export const getEmployer: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  res.status(200).json(await getEmployerForVerification(params.id));
};

/** Approves a pending employer and accepts its verification documents. */
export const approveEmployerHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(approveEmployerSchema, req.body);
  res.status(200).json(
    await approveEmployer({
      adminUserId: adminUserId(req),
      employerId: params.id,
      note: body.note ?? null,
    }),
  );
};

/** Requests changes from a pending employer. */
export const requestEmployerChangesHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(requestEmployerChangesSchema, req.body);
  res.status(200).json(
    await requestEmployerChanges({
      adminUserId: adminUserId(req),
      employerId: params.id,
      note: body.note,
      documentRejections: body.documentRejections ?? null,
    }),
  );
};

/** Rejects a pending employer. */
export const rejectEmployerHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(rejectEmployerSchema, req.body);
  res.status(200).json(
    await rejectEmployer({
      adminUserId: adminUserId(req),
      employerId: params.id,
      note: body.note,
    }),
  );
};

/** Suspends a verified employer. */
export const suspendEmployerHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(suspendEmployerSchema, req.body);
  res.status(200).json(
    await suspendEmployer({
      adminUserId: adminUserId(req),
      employerId: params.id,
      note: body.note,
    }),
  );
};

/** Reinstates a suspended employer. */
export const reinstateEmployerHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(reinstateEmployerSchema, req.body);
  res.status(200).json(
    await reinstateEmployer({
      adminUserId: adminUserId(req),
      employerId: params.id,
      note: body.note,
    }),
  );
};
