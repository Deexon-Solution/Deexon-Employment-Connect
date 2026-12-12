import type { DocumentType, EmployerVerificationStatus } from "../../generated/prisma/enums.js";

/** Document kinds accepted as employer verification evidence. */
export const EMPLOYER_DOCUMENT_KINDS: DocumentType[] = ["CAC_CERTIFICATE", "ID", "OTHER"];

/** Verification document as the employer profile screen expects it. */
export type EmployerDocumentOutput = {
  id: string;
  name: string;
  kind: DocumentType;
  size: number;
  uploadedAt: string;
  status: "UPLOADED" | "ACCEPTED" | "REJECTED";
};

/** Employer profile shape returned by `GET/PUT /v1/employer/me`. */
export type EmployerProfileOutput = {
  id: string;
  businessName: string;
  registrationNumber: string;
  industry: string;
  description: string;
  address: string;
  city: string;
  state: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  website: string;
  verificationStatus: EmployerVerificationStatus;
  verificationNote?: string;
  documents: EmployerDocumentOutput[];
  averageRating: number;
  reviewCount: number;
};

/** Maps a stored document status to the three values the employer UI understands. */
function documentStatusToOutput(status: string): EmployerDocumentOutput["status"] {
  if (status === "ACCEPTED") {
    return "ACCEPTED";
  }
  if (status === "REJECTED") {
    return "REJECTED";
  }
  return "UPLOADED";
}

/** Serializes a stored document row into the API document shape. */
export function serializeEmployerDocument(document: {
  id: string;
  name: string;
  type: DocumentType;
  size: number;
  createdAt: Date;
  status: string;
}): EmployerDocumentOutput {
  return {
    id: document.id,
    name: document.name,
    kind: document.type,
    size: document.size,
    uploadedAt: document.createdAt.toISOString(),
    status: documentStatusToOutput(document.status),
  };
}

/**
 * Serializes an employer row and its documents, filling nullable columns with empty strings so
 * the profile form can bind to every field without null checks.
 */
export function serializeEmployerProfile(
  employer: {
    id: string;
    name: string;
    registrationNumber: string | null;
    industry: string | null;
    description: string | null;
    address: string | null;
    location: string | null;
    state: string | null;
    contactPerson: string | null;
    phone: string | null;
    email: string | null;
    website: string | null;
    verificationStatus: EmployerVerificationStatus;
    verificationNote: string | null;
    averageRating: number;
    reviewCount: number;
  },
  documents: EmployerDocumentOutput[],
): EmployerProfileOutput {
  const verificationNote = employer.verificationNote ?? undefined;
  return {
    id: employer.id,
    businessName: employer.name,
    registrationNumber: employer.registrationNumber ?? "",
    industry: employer.industry ?? "",
    description: employer.description ?? "",
    address: employer.address ?? "",
    city: employer.location ?? "",
    state: employer.state ?? "",
    contactName: employer.contactPerson ?? "",
    contactPhone: employer.phone ?? "",
    contactEmail: employer.email ?? "",
    website: employer.website ?? "",
    verificationStatus: employer.verificationStatus,
    ...(verificationNote ? { verificationNote } : {}),
    documents,
    averageRating: employer.averageRating,
    reviewCount: employer.reviewCount,
  };
}
