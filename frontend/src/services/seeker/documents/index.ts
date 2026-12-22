import { apiRequest } from "@/lib/api";
import type { Document } from "@/types";

/** Ties an upload to one education or experience entry. */
export type EntryLink = { field: "educationEntryId" | "experienceEntryId"; id: string };

/** Largest file the API accepts, in bytes. */
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
/** File types the API accepts; it also checks the file's real contents. */
const ACCEPTED_NAME = /\.(pdf|jpe?g|png)$/i;
/** Value for a file input's `accept` attribute. */
export const DOCUMENT_ACCEPT = ".pdf,.jpg,.jpeg,.png";
/** Shown when a file is the wrong type or too large. */
export const DOCUMENT_RULE_MESSAGE = "Upload a PDF, JPG or PNG file under 5 MB.";

/** Returns a message when the file cannot be uploaded, or undefined when it can. */
export function documentProblem(file: File): string | undefined {
  if (file.size > MAX_DOCUMENT_BYTES || !ACCEPTED_NAME.test(file.name)) {
    return DOCUMENT_RULE_MESSAGE;
  }
  return undefined;
}

/**
 * Chooses whether a file is the CV: named like one, or the seeker has no CV yet.
 * Everything else is stored as a certificate.
 */
export function documentKindFor(file: File, existing: Document[]): Document["type"] {
  const looksLikeCv = /(^|[^a-z])(cv|resume|résumé)([^a-z]|$)/i.test(file.name);
  const hasCv = existing.some((document) => document.type === "CV");
  return looksLikeCv || !hasCv ? "CV" : "CERTIFICATE";
}

/**
 * Uploads one file to the signed-in seeker's documents and returns the stored record.
 * Pass an entry link to attach the file to one education or experience entry.
 */
export async function uploadSeekerDocument(
  file: File,
  kind: Document["type"],
  link?: EntryLink,
): Promise<Document> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("name", file.name);
  formData.append("kind", kind);
  if (link) {
    formData.append(link.field, link.id);
  }
  return apiRequest<Document>("/v1/me/documents", { method: "POST", body: formData });
}

/** Deletes one of the signed-in seeker's documents. */
export async function deleteSeekerDocument(id: string): Promise<void> {
  await apiRequest(`/v1/me/documents/${encodeURIComponent(id)}`, { method: "DELETE" });
}
