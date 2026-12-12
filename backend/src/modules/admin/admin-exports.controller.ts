import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  exportApplications as exportApplicationsCsv,
  exportPlacements as exportPlacementsCsv,
  exportAdminActions as exportAdminActionsCsv,
} from "./admin-exports.service.js";
import { adminExportQuerySchema } from "./admin.schemas.js";

function parseQuery<T>(schema: ZodType<T>, input: unknown): T {
  try {
    return schema.parse(input);
  } catch (error) {
    if (error instanceof ZodError) {
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.length ? issue.path.map(String).join(".") : "query";
        (details[key] ??= []).push(issue.message);
      }
      throw new ValidationError("The request is invalid.", details);
    }
    throw error;
  }
}

/** CSV download of applications for a date range. */
export const exportApplicationsHandler: RequestHandler = async (req, res) => {
  const query = parseQuery(adminExportQuerySchema, req.query);
  const csv = await exportApplicationsCsv({ from: query.from ?? null, to: query.to ?? null });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="applications.csv"');
  res.status(200).send(csv);
};

/** CSV download of placements for a date range. */
export const exportPlacementsHandler: RequestHandler = async (req, res) => {
  const query = parseQuery(adminExportQuerySchema, req.query);
  const csv = await exportPlacementsCsv({ from: query.from ?? null, to: query.to ?? null });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="placements.csv"');
  res.status(200).send(csv);
};

/** CSV download of the admin action log for a date range. */
export const exportAdminActionsHandler: RequestHandler = async (req, res) => {
  const query = parseQuery(adminExportQuerySchema, req.query);
  const csv = await exportAdminActionsCsv({ from: query.from ?? null, to: query.to ?? null });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="admin-actions.csv"');
  res.status(200).send(csv);
};
