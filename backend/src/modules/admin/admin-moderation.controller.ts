import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  publishJob,
  requestJobChanges,
  rejectJob,
  takeDownJob,
} from "./admin-moderate-job.service.js";
import { listJobsForModeration, getJobForModeration } from "./admin-moderation.service.js";
import {
  adminIdParamSchema,
  publishJobSchema,
  requestJobChangesSchema,
  rejectJobSchema,
  takeDownJobSchema,
  adminListQuerySchema,
} from "./admin.schemas.js";

type Auth = { auth?: { user: { id: string } } };

function adminUserId(req: Auth): string {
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

/** Lists jobs awaiting review, oldest first, with the employer's name and verification status. */
export const listJobs: RequestHandler = async (req, res) => {
  const query = parseBody(adminListQuerySchema, req.query);
  const result = await listJobsForModeration({ limit: query.limit, cursor: query.cursor });
  res.status(200).json(result);
};

/** Returns one job under review with every submitted field, including accommodation. */
export const getJob: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  res.status(200).json(await getJobForModeration(params.id));
};

/** Publishes a job under review, setting its published time. */
export const publishJobHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(publishJobSchema, req.body);
  res.status(200).json(
    await publishJob({
      adminUserId: adminUserId(req),
      jobId: params.id,
      note: body.note ?? null,
    }),
  );
};

/** Requests changes to a job under review. */
export const requestJobChangesHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(requestJobChangesSchema, req.body);
  res
    .status(200)
    .json(
      await requestJobChanges({ adminUserId: adminUserId(req), jobId: params.id, note: body.note }),
    );
};

/** Rejects a job under review. */
export const rejectJobHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(rejectJobSchema, req.body);
  res
    .status(200)
    .json(await rejectJob({ adminUserId: adminUserId(req), jobId: params.id, note: body.note }));
};

/** Takes down a live job. */
export const takeDownJobHandler: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(takeDownJobSchema, req.body);
  res
    .status(200)
    .json(await takeDownJob({ adminUserId: adminUserId(req), jobId: params.id, note: body.note }));
};
