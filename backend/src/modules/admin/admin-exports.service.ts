import { ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

const FORMULA_PREFIXES = new Set(["=", "+", "-", "@"]);

/** Escapes a CSV cell and neutralises spreadsheet formula injection. */
export function escapeCsvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  let cell = text;
  if (cell.length > 0 && FORMULA_PREFIXES.has(cell.charAt(0))) {
    cell = `\t${cell}`;
  }
  if (cell.includes(",") || cell.includes('"') || cell.includes("\n") || cell.includes("\r")) {
    cell = `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

/** Builds a UTF-8 CSV string with a header row. */
export function buildCsv(headers: string[], rows: unknown[][]): string {
  const lines: string[] = [headers.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(","));
  }
  return lines.join("\n") + "\n";
}

type DateRange = { from: Date; to: Date };

/** Parses and validates `from`/`to` ISO date query params; `to` is inclusive. */
export function parseDateRange(input: { from?: string | null; to?: string | null }): DateRange {
  const from = input.from ? new Date(`${input.from}T00:00:00Z`) : null;
  const to = input.to ? new Date(`${input.to}T23:59:59Z`) : null;
  if (from && Number.isNaN(from.getTime())) {
    throw new ValidationError("Invalid from date.", { from: ["Use a YYYY-MM-DD date."] });
  }
  if (to && Number.isNaN(to.getTime())) {
    throw new ValidationError("Invalid to date.", { to: ["Use a YYYY-MM-DD date."] });
  }
  if (from && to && to < from) {
    throw new ValidationError("The to date must be on or after the from date.", {
      to: ["Use a date on or after the from date."],
    });
  }
  return { from: from ?? new Date(0), to: to ?? new Date() };
}

export async function exportApplications(input: {
  from?: string | null;
  to?: string | null;
}): Promise<string> {
  const range = parseDateRange(input);
  const applications = await prisma.application.findMany({
    where: { createdAt: { gte: range.from, lte: range.to } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      jobId: true,
      seekerId: true,
      status: true,
      coverNote: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  const headers = ["id", "jobId", "seekerId", "status", "coverNote", "createdAt", "updatedAt"];
  const rows = applications.map((application) => [
    application.id,
    application.jobId,
    application.seekerId,
    application.status,
    application.coverNote ?? "",
    application.createdAt.toISOString(),
    application.updatedAt.toISOString(),
  ]);
  return buildCsv(headers, rows);
}

export async function exportPlacements(input: {
  from?: string | null;
  to?: string | null;
}): Promise<string> {
  const range = parseDateRange(input);
  const placements = await prisma.placement.findMany({
    where: { createdAt: { gte: range.from, lte: range.to } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      offerId: true,
      employerConfirmedAt: true,
      seekerConfirmedAt: true,
      confirmedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  const headers = [
    "id",
    "offerId",
    "employerConfirmedAt",
    "seekerConfirmedAt",
    "confirmedAt",
    "createdAt",
    "updatedAt",
  ];
  const rows = placements.map((placement) => [
    placement.id,
    placement.offerId,
    placement.employerConfirmedAt ? placement.employerConfirmedAt.toISOString() : "",
    placement.seekerConfirmedAt ? placement.seekerConfirmedAt.toISOString() : "",
    placement.confirmedAt ? placement.confirmedAt.toISOString() : "",
    placement.createdAt.toISOString(),
    placement.updatedAt.toISOString(),
  ]);
  return buildCsv(headers, rows);
}

export async function exportAdminActions(input: {
  from?: string | null;
  to?: string | null;
}): Promise<string> {
  const range = parseDateRange(input);
  const actions = await prisma.adminAction.findMany({
    where: { createdAt: { gte: range.from, lte: range.to } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      adminUserId: true,
      action: true,
      targetType: true,
      targetId: true,
      note: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  const headers = [
    "id",
    "adminUserId",
    "action",
    "targetType",
    "targetId",
    "note",
    "createdAt",
    "updatedAt",
  ];
  const rows = actions.map((action) => [
    action.id,
    action.adminUserId,
    action.action,
    action.targetType,
    action.targetId,
    action.note ?? "",
    action.createdAt.toISOString(),
    action.updatedAt.toISOString(),
  ]);
  return buildCsv(headers, rows);
}
