import type { EmployerDocument } from "@/types";

/** Maps stored verification document kinds to the labels employers and reviewers see. */
export const DOCUMENT_KIND_LABELS: Record<EmployerDocument["kind"], string> = {
  CAC_CERTIFICATE: "CAC certificate",
  ID: "ID document",
  OTHER: "Other document",
};

/** Maps stored document review states to words without changing the status badge kit. */
export const DOCUMENT_STATUS_LABELS: Record<EmployerDocument["status"], string> = {
  UPLOADED: "Uploaded",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
};

/** Rounds a stored file size to whole kilobytes for the company page. */
export function formatDocumentSize(size: number) {
  return `${Math.round(size / 1000)} KB`;
}
