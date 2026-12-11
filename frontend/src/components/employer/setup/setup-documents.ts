import { employerDocumentInputSchema } from "@/schemas/employer";
import type { EmployerDocumentInput } from "@/types";

/** Pairs the two verification document categories with their field labels. */
export const DOCUMENT_SLOTS = [
  { kind: "CAC_CERTIFICATE", label: "CAC certificate" },
  { kind: "ID", label: "ID document" },
] as const;

export const DOCUMENT_HINT = "PDF, JPG or PNG, up to 5 MB";

const MIME_BY_EXTENSION = new Map([
  ["pdf", "application/pdf"],
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["png", "image/png"],
]);

/** Shares the allowed formats with the native file picker. */
export const DOCUMENT_ACCEPT = Array.from(MIME_BY_EXTENSION.keys(), (extension) => `.${extension}`)
  .concat(Array.from(new Set(MIME_BY_EXTENSION.values())))
  .join(",");

/** Validates the file's type and size while keeping only the E0 service metadata. */
export function parseSetupDocument(kind: EmployerDocumentInput["kind"], file: File) {
  const extension = file.name.toLowerCase().match(/\.([^.]+)$/)?.[1];
  const mime = MIME_BY_EXTENSION.get(extension ?? "");

  if (!mime || (file.type && file.type !== mime)) {
    return { error: "Choose a PDF, JPG or PNG file." };
  }

  const result = employerDocumentInputSchema.safeParse({ kind, name: file.name, size: file.size });
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  return { document: result.data };
}
