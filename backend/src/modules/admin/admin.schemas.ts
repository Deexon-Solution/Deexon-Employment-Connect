import { z } from "zod";

/** Verification statuses an admin can decide on. */
export const verificationDecisionSchema = z.enum(["VERIFIED", "CHANGES_REQUESTED", "REJECTED"]);

/** A single document rejection decision, with the reason shown to the employer. */
export const documentRejectionSchema = z.object({
  documentId: z.string().min(1, "Provide a document id."),
  reason: z.string().trim().min(1, "Enter a reason.").max(500, "Use up to 500 characters."),
});

/** Body for approving a pending employer. */
export const approveEmployerSchema = z.object({
  note: z.string().trim().max(500, "Use up to 500 characters.").optional(),
});

/** Body for requesting changes from a pending employer. */
export const requestEmployerChangesSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
  documentRejections: z.array(documentRejectionSchema).optional(),
});

/** Body for rejecting a pending employer. */
export const rejectEmployerSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Body for suspending a verified employer. */
export const suspendEmployerSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Body for reinstating a suspended employer. */
export const reinstateEmployerSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Moderation statuses an admin can decide on for a job. */
export const moderationDecisionSchema = z.enum(["LIVE", "CHANGES_REQUESTED", "CLOSED"]);

/** Body for publishing a job under review. */
export const publishJobSchema = z.object({
  note: z.string().trim().max(500, "Use up to 500 characters.").optional(),
});

/** Body for requesting changes to a job under review. */
export const requestJobChangesSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Body for rejecting a job under review. */
export const rejectJobSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Body for taking down a live job. */
export const takeDownJobSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Report resolution action. */
export const reportActionSchema = z.enum(["hide", "unhide", "none", "take_down"]);

/** Body for resolving a report. */
export const resolveReportSchema = z.object({
  action: reportActionSchema,
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Body for dismissing a report. */
export const dismissReportSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Body for disabling or enabling a user account. */
export const toggleUserSchema = z.object({
  note: z.string().trim().min(1, "Enter a note.").max(500, "Use up to 500 characters."),
});

/** Route param for a single target by id. */
export const adminIdParamSchema = z.object({
  id: z.string().min(1, "Provide an id."),
});

/** Query for paginated admin lists. */
export const adminListQuerySchema = z.object({
  status: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Query for the admin jobs list: the review queue by default, or live jobs to take down. */
export const adminJobQuerySchema = z.object({
  status: z.enum(["IN_REVIEW", "LIVE"]).default("IN_REVIEW"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Query for the reports queue, filtered by report status. */
export const adminReportQuerySchema = z.object({
  status: z.enum(["OPEN", "RESOLVED", "DISMISSED"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Query for the users list, searched by email. */
export const adminUserQuerySchema = z.object({
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Query for date-range exports. */
export const adminExportQuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});
