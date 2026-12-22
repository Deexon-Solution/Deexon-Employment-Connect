import type { DocumentType } from "../../generated/prisma/enums.js";
import { createFileToken } from "../../lib/file-token.js";
import { NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { fileStorage } from "../../lib/storage.js";
import { requireOwnEducation } from "../education/education.service.js";
import { requireOwnExperience } from "../experience/experience.service.js";
import { SEEKER_DOCUMENT_KINDS } from "../employer/employer-documents.service.js";
import { EMPLOYER_DOCUMENT_KINDS } from "../employer/employer.serializers.js";

/** A single uploaded file after multer has buffered it in memory. */
export type UploadedFile = {
  filename: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
};

/** Stores a seeker's CV or certificate and records it against the user's profile. */
export async function addSeekerDocument(
  userId: string,
  file: UploadedFile,
  meta: { name: string; kind: DocumentType; educationEntryId?: string; experienceEntryId?: string },
) {
  if (EMPLOYER_DOCUMENT_KINDS.includes(meta.kind)) {
    throw new ValidationError("Seeker documents cannot use an employer document kind.", {
      kind: [`Use one of: ${SEEKER_DOCUMENT_KINDS.join(", ")}.`],
    });
  }
  if (meta.educationEntryId && meta.experienceEntryId) {
    throw new ValidationError("Attach the file to one entry only.", {
      file: ["Choose either an education or an experience entry."],
    });
  }
  // Each check throws 404 unless the entry belongs to this seeker.
  if (meta.educationEntryId) {
    await requireOwnEducation(userId, meta.educationEntryId);
  }
  if (meta.experienceEntryId) {
    await requireOwnExperience(userId, meta.experienceEntryId);
  }
  const isSupporting = Boolean(meta.educationEntryId || meta.experienceEntryId);
  const { storageKey } = await fileStorage.saveFile(file);
  return prisma.document.create({
    data: {
      ownerUserId: userId,
      name: meta.name,
      type: isSupporting ? "CERTIFICATE" : meta.kind,
      educationEntryId: meta.educationEntryId ?? null,
      experienceEntryId: meta.experienceEntryId ?? null,
      size: file.size,
      mimeType: file.mimeType,
      storageKey,
      status: "READY",
    },
  });
}

/** Deletes one of the user's seeker documents and its stored file. */
export async function removeSeekerDocument(userId: string, documentId: string): Promise<void> {
  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (
    !document ||
    document.ownerUserId !== userId ||
    !SEEKER_DOCUMENT_KINDS.includes(document.type)
  ) {
    throw new NotFoundError("Document not found.");
  }
  await prisma.document.delete({ where: { id: documentId } });
  if (document.storageKey) {
    await fileStorage.deleteFile(document.storageKey).catch(() => {
      // Storage deletion is best-effort; the database row is already gone.
    });
  }
}

/** Lists the user's seeker documents, newest first. */
export async function listSeekerDocuments(userId: string) {
  const documents = await prisma.document.findMany({
    // Files attached to an education entry are listed with that entry instead.
    where: {
      ownerUserId: userId,
      type: { in: SEEKER_DOCUMENT_KINDS },
      educationEntryId: null,
      experienceEntryId: null,
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, type: true, size: true, status: true },
  });
  return { items: documents };
}

/** Returns a short-lived, signed URL for one of the user's seeker documents. The URL points
 * at `GET /v1/files/{token}` and is valid for five minutes.
 * @throws NotFoundError when the document does not belong to the user.
 */
export async function getSeekerDocumentUrl(
  userId: string,
  documentId: string,
): Promise<{ url: string; expiresAt: string }> {
  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (
    !document ||
    document.ownerUserId !== userId ||
    !SEEKER_DOCUMENT_KINDS.includes(document.type)
  ) {
    throw new NotFoundError("Document not found.");
  }
  const { token, expiresAt } = createFileToken(document.id, userId);
  return { url: `/v1/files/${token}`, expiresAt };
}
