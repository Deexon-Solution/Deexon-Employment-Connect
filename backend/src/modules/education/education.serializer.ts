import type { DocumentStatus, DocumentType } from "../../generated/prisma/enums.js";

/** An education entry row with its supporting documents. */
export type EducationRecord = {
  id: string;
  institution: string;
  qualification: string;
  location: string;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  details: string | null;
  documents: {
    id: string;
    name: string;
    type: DocumentType;
    size: number;
    status: DocumentStatus;
  }[];
};

/** An education entry as the API returns it; `D` is the document shape for the reader. */
export type EducationEntryOutput<D> = {
  id: string;
  institution: string;
  qualification: string;
  location: string;
  startMonth: string;
  endMonth: string;
  isCurrent: boolean;
  details: string;
  documents: D[];
};

/** Writes a month as YYYY-MM. */
function toMonth(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/** Turns a YYYY-MM month into the first day of that month (UTC). */
export function fromMonth(value: string): Date {
  return new Date(`${value}-01T00:00:00.000Z`);
}

/**
 * Serializes an education entry. Pass a document mapper to add signed links for employers;
 * the owner's own view returns the documents as they are.
 */
export function serializeEducationEntry<D>(
  entry: EducationRecord,
  mapDocument: (document: EducationRecord["documents"][number]) => D,
): EducationEntryOutput<D> {
  return {
    id: entry.id,
    institution: entry.institution,
    qualification: entry.qualification,
    location: entry.location,
    startMonth: toMonth(entry.startDate),
    endMonth: entry.endDate ? toMonth(entry.endDate) : "",
    isCurrent: entry.isCurrent,
    details: entry.details ?? "",
    documents: entry.documents.map(mapDocument),
  };
}

/** Prisma include that loads an entry's documents in upload order. */
export const educationInclude = {
  documents: {
    orderBy: { createdAt: "asc" as const },
    select: { id: true, name: true, type: true, size: true, status: true },
  },
};

/** Prisma ordering: most recent education first. */
export const educationOrder = [{ startDate: "desc" as const }, { createdAt: "desc" as const }];
