import { z } from "zod";

/** Multipart document metadata; the file itself carries the size and MIME type. */
export const seekerDocumentMetaSchema = z.object({
  name: z.string().trim().min(1, "Choose a document."),
  kind: z.enum(["CV", "CERTIFICATE"]),
  /** Attaches the file to one education entry; such files are stored as certificates. */
  educationEntryId: z.string().trim().min(1).optional(),
  /** Attaches the file to one experience entry (a reference letter or work sample). */
  experienceEntryId: z.string().trim().min(1).optional(),
});

/** Route param for a single seeker document. */
export const seekerDocumentParamSchema = z.object({
  id: z.string().min(1, "Provide a document id."),
});
