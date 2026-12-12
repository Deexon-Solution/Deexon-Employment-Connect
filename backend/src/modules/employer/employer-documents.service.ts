import type { DocumentType } from "../../generated/prisma/enums.js";
import { env } from "../../config/env.js";
import { NotFoundError, ValidationError } from "../../lib/errors.js";
import { createFileToken } from "../../lib/file-token.js";
import { prisma } from "../../lib/prisma.js";
import { fileStorage } from "../../lib/storage.js";
import { requireEmployerForUser } from "./employer-context.js";
import {
  EMPLOYER_DOCUMENT_KINDS,
  serializeEmployerDocument,
  type EmployerDocumentOutput,
} from "./employer.serializers.js";

/** Document kinds owned by seekers; employer uploads must not use them. */
export const SEEKER_DOCUMENT_KINDS: DocumentType[] = ["CV", "CERTIFICATE"];

/** Metadata-only document payload accepted by the contract's JSON `addEmployerDocument`. */
export type EmployerDocumentInput = {
  name: string;
  kind: DocumentType;
  size: number;
};

/** A single uploaded file after multer has buffered it in memory. */
export type UploadedFile = {
  filename: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
};

/** Lists the user's verification documents, newest first. */
export async function listEmployerDocuments(userId: string): Promise<EmployerDocumentOutput[]> {
  const documents = await prisma.document.findMany({
    where: { ownerUserId: userId, type: { in: EMPLOYER_DOCUMENT_KINDS } },
    orderBy: { createdAt: "desc" },
  });
  return documents.map(serializeEmployerDocument);
}

/**
 * Stores a multipart verification upload after validating its real type and size, then records it.
 * Rejects seeker document kinds (`CV`, `CERTIFICATE`) because they belong to seeker profiles.
 * @throws ValidationError when the file type or size is rejected, or the kind is a seeker kind.
 */
export async function addEmployerDocument(
  userId: string,
  file: UploadedFile,
  meta: { name: string; kind: DocumentType },
): Promise<EmployerDocumentOutput> {
  await requireEmployerForUser(userId);
  if (SEEKER_DOCUMENT_KINDS.includes(meta.kind)) {
    throw new ValidationError("Employer documents cannot use a seeker document kind.", {
      kind: [`Use one of: ${EMPLOYER_DOCUMENT_KINDS.join(", ")}.`],
    });
  }
  const { storageKey } = await fileStorage.saveFile(file);
  const document = await prisma.document.create({
    data: {
      ownerUserId: userId,
      name: meta.name,
      type: meta.kind,
      size: file.size,
      mimeType: file.mimeType,
      storageKey,
      status: "UPLOADED",
    },
  });
  return serializeEmployerDocument(document);
}

/** Environments where the contract's metadata-only document shortcut is allowed. */
const METADATA_UPLOAD_ENVIRONMENTS = new Set(["development", "test"]);

/**
 * Records metadata-only verification documents for clients that do not yet upload files.
 * The shortcut is limited to development and test; live environments must upload real files.
 * @throws ValidationError outside development and test.
 */
export async function addEmployerDocumentMetadata(
  userId: string,
  input: EmployerDocumentInput,
  nodeEnv: string = env.NODE_ENV,
): Promise<EmployerDocumentOutput> {
  if (!METADATA_UPLOAD_ENVIRONMENTS.has(nodeEnv)) {
    throw new ValidationError("Metadata-only document uploads are not available.", {
      file: ["Upload a PDF, JPG or PNG file."],
    });
  }
  await requireEmployerForUser(userId);
  const document = await prisma.document.create({
    data: {
      ownerUserId: userId,
      name: input.name,
      type: input.kind,
      size: input.size,
      status: "UPLOADED",
    },
  });
  return serializeEmployerDocument(document);
}

/**
 * Deletes one of the user's verification documents and its stored file, returning the remaining
 * documents so the profile screen can refresh in place.
 * @throws NotFoundError when the document does not belong to the user.
 */
export async function deleteEmployerDocument(
  userId: string,
  documentId: string,
): Promise<EmployerDocumentOutput[]> {
  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (
    !document ||
    document.ownerUserId !== userId ||
    !EMPLOYER_DOCUMENT_KINDS.includes(document.type)
  ) {
    throw new NotFoundError("Verification document not found.");
  }
  await prisma.document.delete({ where: { id: documentId } });
  if (document.storageKey) {
    await fileStorage.deleteFile(document.storageKey).catch(() => {
      // Storage deletion is best-effort; the database row is already gone.
    });
  }
  return listEmployerDocuments(userId);
}

/**
 * Returns a short-lived, signed URL for one of the user's verification documents. The URL points
 * at `GET /v1/files/{token}` and is valid for five minutes.
 * @throws NotFoundError when the document does not belong to the user.
 */
export async function getDocumentUrl(
  userId: string,
  documentId: string,
): Promise<{ url: string; expiresAt: string }> {
  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (
    !document ||
    document.ownerUserId !== userId ||
    !EMPLOYER_DOCUMENT_KINDS.includes(document.type)
  ) {
    throw new NotFoundError("Verification document not found.");
  }
  const { token, expiresAt } = createFileToken(document.id, userId);
  return { url: `/v1/files/${token}`, expiresAt };
}
