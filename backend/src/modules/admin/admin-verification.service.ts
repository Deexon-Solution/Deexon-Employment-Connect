import type { EmployerVerificationStatus } from "../../generated/prisma/enums.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { createFileToken } from "../../lib/file-token.js";
import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { EMPLOYER_DOCUMENT_KINDS } from "../employer/employer.serializers.js";

export type AdminEmployerSummary = {
  id: string;
  slug: string;
  name: string;
  location: string | null;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  verificationStatus: EmployerVerificationStatus;
  verificationNote: string | null;
  suspendedAt: Date | null;
  documentCount: number;
  updatedAt: Date;
};

/** The business profile fields staff check before verifying an employer. */
export type AdminEmployerBusiness = {
  registrationNumber: string | null;
  industry: string | null;
  description: string | null;
  address: string | null;
  state: string | null;
  website: string | null;
};

export type AdminEmployerDocument = {
  id: string;
  name: string;
  kind: string;
  size: number;
  status: string;
  rejectionReason: string | null;
  uploadedAt: string;
  url: string;
  urlExpiresAt: string;
};

export type AdminEmployerHistory = {
  id: string;
  action: string;
  note: string | null;
  createdAt: string;
};

/** Lists employers grouped by verification status, defaulting to PENDING, oldest submission first. */
export async function listEmployersForVerification(input: {
  status?: EmployerVerificationStatus | null;
  limit: number;
  cursor?: string | null;
}): Promise<{
  items: AdminEmployerSummary[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total?: number };
}> {
  const status = input.status ?? "PENDING";
  const employers = await prisma.employer.findMany({
    where: { verificationStatus: status },
    orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      location: true,
      contactPerson: true,
      phone: true,
      email: true,
      verificationStatus: true,
      verificationNote: true,
      suspendedAt: true,
      updatedAt: true,
      ownerUserId: true,
    },
  });
  const documentCounts = await countEmployerDocuments(
    employers.map((employer) => employer.ownerUserId),
  );
  const documentCountByOwner = new Map(documentCounts.map((row) => [row.ownerUserId, row._count]));
  const items = employers.map((employer) => ({
    id: employer.id,
    slug: employer.slug,
    name: employer.name,
    location: employer.location,
    contactPerson: employer.contactPerson,
    phone: employer.phone,
    email: employer.email,
    verificationStatus: employer.verificationStatus,
    verificationNote: employer.verificationNote,
    suspendedAt: employer.suspendedAt,
    documentCount: documentCountByOwner.get(employer.ownerUserId) ?? 0,
    updatedAt: employer.updatedAt,
  }));
  const page = paginate(items, input.limit, decodeCursor(input.cursor));
  return {
    items: page.items,
    pageInfo: {
      nextCursor: page.pageInfo.nextCursor,
      hasMore: page.pageInfo.hasMore,
      total: page.pageInfo.total ?? undefined,
    },
  };
}

async function countEmployerDocuments(ownerUserIds: string[]) {
  if (ownerUserIds.length === 0) {
    return [];
  }
  return prisma.document.groupBy({
    by: ["ownerUserId"],
    where: { ownerUserId: { in: ownerUserIds }, type: { in: EMPLOYER_DOCUMENT_KINDS } },
    _count: true,
  });
}

/** Returns one employer's verification profile with documents, signed links and decision history. */
export async function getEmployerForVerification(employerId: string): Promise<{
  employer: AdminEmployerSummary;
  business: AdminEmployerBusiness;
  documents: AdminEmployerDocument[];
  history: AdminEmployerHistory[];
}> {
  const employer = await prisma.employer.findUnique({
    where: { id: employerId },
    select: {
      id: true,
      slug: true,
      name: true,
      location: true,
      contactPerson: true,
      phone: true,
      email: true,
      ownerUserId: true,
      verificationStatus: true,
      verificationNote: true,
      suspendedAt: true,
      updatedAt: true,
      registrationNumber: true,
      industry: true,
      description: true,
      address: true,
      state: true,
      website: true,
    },
  });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }

  const documents = await prisma.document.findMany({
    where: {
      ownerUserId: employer.ownerUserId,
      type: { in: EMPLOYER_DOCUMENT_KINDS },
    },
    orderBy: { createdAt: "desc" },
  });
  const documentRows = await Promise.all(
    documents.map(async (document) => {
      const { token, expiresAt } = createFileToken(document.id, employer.ownerUserId);
      return {
        id: document.id,
        name: document.name,
        kind: document.type,
        size: document.size,
        status: document.status,
        rejectionReason: document.rejectionReason ?? null,
        uploadedAt: document.createdAt.toISOString(),
        url: `/v1/files/${token}`,
        urlExpiresAt: expiresAt,
      };
    }),
  );

  const actions = await prisma.adminAction.findMany({
    where: { targetType: "employer", targetId: employerId },
    orderBy: { createdAt: "desc" },
    select: { id: true, action: true, note: true, createdAt: true },
  });

  return {
    employer: {
      id: employer.id,
      slug: employer.slug,
      name: employer.name,
      location: employer.location,
      contactPerson: employer.contactPerson,
      phone: employer.phone,
      email: employer.email,
      verificationStatus: employer.verificationStatus,
      verificationNote: employer.verificationNote,
      suspendedAt: employer.suspendedAt,
      documentCount: documents.length,
      updatedAt: employer.updatedAt,
    },
    business: {
      registrationNumber: employer.registrationNumber,
      industry: employer.industry,
      description: employer.description,
      address: employer.address,
      state: employer.state,
      website: employer.website,
    },
    documents: documentRows,
    history: actions.map((action) => ({
      id: action.id,
      action: action.action,
      note: action.note,
      createdAt: action.createdAt.toISOString(),
    })),
  };
}
