import { z } from "zod";

import { apiRequest } from "@/lib/api";
import {
  adminEmployerDetailSchema,
  adminEmployerPageSchema,
  adminJobDetailSchema,
  adminJobPageSchema,
  adminReportPageSchema,
  adminUserPageSchema,
  dashboardCountsSchema,
  employerDecisionSchema,
  jobDecisionSchema,
  okResponseSchema,
  suspensionDecisionSchema,
} from "@/schemas/admin";
import type {
  AdminEmployerDetail,
  AdminJobDetail,
  AdminListOptions,
  DashboardCounts,
  DocumentRejection,
  EmployerDecision,
  ExportKind,
  ExportRange,
  JobDecision,
  OkResponse,
  Page,
  AdminEmployer,
  AdminJob,
  AdminReport,
  AdminUser,
  SuspensionDecision,
} from "@/types/admin";

const DEFAULT_LIMIT = 20;
/** Maps each export kind to its download file name. */
const EXPORT_FILES: Record<ExportKind, string> = {
  applications: "applications.csv",
  placements: "placements.csv",
  "admin-actions": "admin-actions.csv",
};

/** Builds a paginated admin path, omitting unset filters so defaults apply. */
function buildListPath(basePath: string, options: AdminListOptions = {}) {
  const params = new URLSearchParams();
  if (options.status) {
    params.set("status", options.status);
  }
  if (options.search) {
    params.set("search", options.search);
  }
  params.set("limit", String(options.limit ?? DEFAULT_LIMIT));
  if (options.cursor) {
    params.set("cursor", options.cursor);
  }
  return `${basePath}?${params.toString()}`;
}

/** Posts a JSON admin decision body and returns the validated response. */
function postDecision<Goal>(path: string, body: unknown, schema: z.ZodType<Goal>) {
  return apiRequest(path, { method: "POST", body: JSON.stringify(body) }, schema);
}

/** Fetches dashboard counts and the oldest waiting item in each queue. */
export function fetchDashboardCounts() {
  return apiRequest(
    "/v1/admin/dashboard",
    undefined,
    dashboardCountsSchema,
  ) as Promise<DashboardCounts>;
}

/** Fetches one page of employers for a verification status, oldest first. */
export function listEmployersForVerification(options: AdminListOptions = {}) {
  return fetchPage<AdminEmployer>(
    buildListPath("/v1/admin/employers", options),
    adminEmployerPageSchema as z.ZodType<Page<AdminEmployer>>,
  );
}

/** Fetches one page of a validated admin list shape. */
function fetchPage<Row>(path: string, schema: z.ZodType<Page<Row>>) {
  return apiRequest(path, undefined, schema);
}

/** Fetches one employer's business details, documents and decision history. */
export function getEmployerForVerification(employerId: string) {
  const path = `/v1/admin/employers/${encodeURIComponent(employerId)}`;
  return apiRequest(path, undefined, adminEmployerDetailSchema) as Promise<AdminEmployerDetail>;
}

/** Approves a pending employer, optionally recording a note. */
export function approveEmployer(employerId: string, note?: string) {
  return postDecision<EmployerDecision>(
    `/v1/admin/employers/${encodeURIComponent(employerId)}/verify`,
    { note: note?.trim() || undefined },
    employerDecisionSchema as z.ZodType<EmployerDecision>,
  );
}

/** Requests changes from a pending employer, optionally rejecting documents. */
export function requestEmployerChanges(input: {
  employerId: string;
  note: string;
  documentRejections?: DocumentRejection[];
}) {
  return postDecision<EmployerDecision>(
    `/v1/admin/employers/${encodeURIComponent(input.employerId)}/changes-requested`,
    { note: input.note, documentRejections: input.documentRejections },
    employerDecisionSchema as z.ZodType<EmployerDecision>,
  );
}

/** Rejects a pending employer, recording the required note. */
export function rejectEmployer(employerId: string, note: string) {
  return postDecision<EmployerDecision>(
    `/v1/admin/employers/${encodeURIComponent(employerId)}/reject`,
    { note },
    employerDecisionSchema as z.ZodType<EmployerDecision>,
  );
}

/** Suspends a verified employer, recording the required note. */
export function suspendEmployer(employerId: string, note: string) {
  return postDecision<SuspensionDecision>(
    `/v1/admin/employers/${encodeURIComponent(employerId)}/suspend`,
    { note },
    suspensionDecisionSchema as z.ZodType<SuspensionDecision>,
  );
}

/** Reinstates a suspended employer, recording the required note. */
export function reinstateEmployer(employerId: string, note: string) {
  return postDecision<SuspensionDecision>(
    `/v1/admin/employers/${encodeURIComponent(employerId)}/reinstate`,
    { note },
    suspensionDecisionSchema as z.ZodType<SuspensionDecision>,
  );
}

/** Fetches one page of jobs waiting for moderation, oldest first. */
export function listJobsForModeration(options: AdminListOptions = {}) {
  return fetchPage<AdminJob>(
    buildListPath("/v1/admin/jobs", options),
    adminJobPageSchema as z.ZodType<Page<AdminJob>>,
  );
}

/** Fetches every submitted field of one job under review. */
export function getJobForModeration(jobId: string) {
  const path = `/v1/admin/jobs/${encodeURIComponent(jobId)}`;
  return apiRequest(path, undefined, adminJobDetailSchema) as Promise<AdminJobDetail>;
}

/** Publishes a job under review, optionally recording a note. */
export function publishJob(jobId: string, note?: string) {
  return postDecision<JobDecision>(
    `/v1/admin/jobs/${encodeURIComponent(jobId)}/publish`,
    { note: note?.trim() || undefined },
    jobDecisionSchema as z.ZodType<JobDecision>,
  );
}

/** Requests changes to a job under review, recording the required note. */
export function requestJobChanges(jobId: string, note: string) {
  return postDecision<JobDecision>(
    `/v1/admin/jobs/${encodeURIComponent(jobId)}/changes-requested`,
    { note },
    jobDecisionSchema as z.ZodType<JobDecision>,
  );
}

/** Rejects a job under review, recording the required note. */
export function rejectJob(jobId: string, note: string) {
  return postDecision<JobDecision>(
    `/v1/admin/jobs/${encodeURIComponent(jobId)}/reject`,
    { note },
    jobDecisionSchema as z.ZodType<JobDecision>,
  );
}

/** Takes down a live job, recording the required note. */
export function takeDownJob(jobId: string, note: string) {
  return postDecision<JobDecision>(
    `/v1/admin/jobs/${encodeURIComponent(jobId)}/take-down`,
    { note },
    jobDecisionSchema as z.ZodType<JobDecision>,
  );
}

/** Fetches one page of review reports, newest first. */
export function listReviewReports(options: AdminListOptions = {}) {
  const path = buildListPath("/v1/admin/reports/reviews", options);
  return fetchPage<AdminReport>(path, adminReportPageSchema as z.ZodType<Page<AdminReport>>);
}

/** Fetches one page of listing reports, newest first. */
export function listListingReports(options: AdminListOptions = {}) {
  const path = buildListPath("/v1/admin/reports/listings", options);
  return fetchPage<AdminReport>(path, adminReportPageSchema as z.ZodType<Page<AdminReport>>);
}

/** Resolves a review report by hiding, unhiding or taking no action. */
export function resolveReviewReport(reportId: string, action: string, note: string) {
  return postDecision<OkResponse>(
    `/v1/admin/reports/reviews/${encodeURIComponent(reportId)}/resolve`,
    { action, note },
    okResponseSchema as z.ZodType<OkResponse>,
  );
}

/** Dismisses a review report without touching the review. */
export function dismissReviewReport(reportId: string, note: string) {
  return postDecision<OkResponse>(
    `/v1/admin/reports/reviews/${encodeURIComponent(reportId)}/dismiss`,
    { note },
    okResponseSchema as z.ZodType<OkResponse>,
  );
}

/** Resolves a listing report by taking the listing down or taking no action. */
export function resolveListingReport(reportId: string, action: string, note: string) {
  return postDecision<OkResponse>(
    `/v1/admin/reports/listings/${encodeURIComponent(reportId)}/resolve`,
    { action, note },
    okResponseSchema as z.ZodType<OkResponse>,
  );
}

/** Dismisses a listing report without touching the listing. */
export function dismissListingReport(reportId: string, note: string) {
  return postDecision<OkResponse>(
    `/v1/admin/reports/listings/${encodeURIComponent(reportId)}/dismiss`,
    { note },
    okResponseSchema as z.ZodType<OkResponse>,
  );
}

/** Fetches one page of users, optionally searched by email. */
export function listUsers(options: AdminListOptions = {}) {
  return fetchPage<AdminUser>(
    buildListPath("/v1/admin/users", options),
    adminUserPageSchema as z.ZodType<Page<AdminUser>>,
  );
}

/** Disables a user account, recording the required note. */
export function disableUser(userId: string, note: string) {
  return postDecision<OkResponse>(
    `/v1/admin/users/${encodeURIComponent(userId)}/disable`,
    { note },
    okResponseSchema as z.ZodType<OkResponse>,
  );
}

/** Enables a disabled user account, recording the required note. */
export function enableUser(userId: string, note: string) {
  return postDecision<OkResponse>(
    `/v1/admin/users/${encodeURIComponent(userId)}/enable`,
    { note },
    okResponseSchema as z.ZodType<OkResponse>,
  );
}

/** Downloads one CSV export through the API with the signed-in session. */
export async function downloadExport(kind: ExportKind, range: ExportRange = {}) {
  const params = new URLSearchParams();
  if (range.from) {
    params.set("from", range.from);
  }
  if (range.to) {
    params.set("to", range.to);
  }
  const query = params.toString();
  const path = `/v1/admin/exports/${kind}${query ? `?${query}` : ""}`;
  const csv = await apiRequest<string>(path, undefined, z.string());
  triggerCsvDownload(csv, EXPORT_FILES[kind]);
}

/** Saves CSV text as a browser download. */
function triggerCsvDownload(csv: string, fileName: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(objectUrl);
}

/** Downloads the applications CSV for the given range. */
export function exportApplications(range: ExportRange = {}) {
  return downloadExport("applications", range);
}

/** Downloads the placements CSV for the given range. */
export function exportPlacements(range: ExportRange = {}) {
  return downloadExport("placements", range);
}

/** Downloads the admin action log CSV for the given range. */
export function exportAdminActions(range: ExportRange = {}) {
  return downloadExport("admin-actions", range);
}
