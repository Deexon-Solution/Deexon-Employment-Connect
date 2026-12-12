import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  resolveReviewReport as resolveReviewReportService,
  dismissReviewReport as dismissReviewReportService,
  resolveListingReport as resolveListingReportService,
  dismissListingReport as dismissListingReportService,
} from "./admin-resolve-report.service.js";
import {
  listReviewReports as listReviewReportsService,
  listListingReports as listListingReportsService,
} from "./admin-reports.service.js";
import {
  adminIdParamSchema,
  resolveReportSchema,
  dismissReportSchema,
  adminReportQuerySchema,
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

/** Lists review reports, defaulting to OPEN, newest first, with the reported review and count. */
export const listReviewReports: RequestHandler = async (req, res) => {
  const query = parseBody(adminReportQuerySchema, req.query);
  const result = await listReviewReportsService({
    status: query.status ?? undefined,
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};

/** Lists listing reports, defaulting to OPEN, newest first, with the reported listing and count. */
export const listListingReports: RequestHandler = async (req, res) => {
  const query = parseBody(adminReportQuerySchema, req.query);
  const result = await listListingReportsService({
    status: query.status ?? undefined,
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};

/** Resolves a review report: hide, unhide or take no action on the review. */
export const resolveReviewReport: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(resolveReportSchema, req.body);
  await resolveReviewReportService({
    adminUserId: adminUserId(req),
    reportId: params.id,
    action: body.action,
    note: body.note,
  });
  res.status(200).json({ ok: true });
};

/** Dismisses a review report without touching the review. */
export const dismissReviewReport: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(dismissReportSchema, req.body);
  await dismissReviewReportService({
    adminUserId: adminUserId(req),
    reportId: params.id,
    note: body.note,
  });
  res.status(200).json({ ok: true });
};

/** Resolves a listing report: take the listing down or take no action. */
export const resolveListingReport: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(resolveReportSchema, req.body);
  await resolveListingReportService({
    adminUserId: adminUserId(req),
    reportId: params.id,
    action: body.action,
    note: body.note,
  });
  res.status(200).json({ ok: true });
};

/** Dismisses a listing report without touching the listing. */
export const dismissListingReport: RequestHandler = async (req, res) => {
  const params = parseParams(adminIdParamSchema, req.params);
  const body = parseBody(dismissReportSchema, req.body);
  await dismissListingReportService({
    adminUserId: adminUserId(req),
    reportId: params.id,
    note: body.note,
  });
  res.status(200).json({ ok: true });
};
