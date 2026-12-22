import type { DocumentStatus, DocumentType } from "../../generated/prisma/enums.js";

/** An experience entry row with its supporting documents. */
export type ExperienceRecord = {
  id: string;
  title: string;
  organisation: string;
  field: string | null;
  startDate: Date | null;
  endDate: Date | null;
  isCurrent: boolean;
  description: string;
  documents: {
    id: string;
    name: string;
    type: DocumentType;
    size: number;
    status: DocumentStatus;
  }[];
};

/** An experience entry as the API returns it; `D` is the document shape for the reader. */
export type ExperienceEntryOutput<D> = {
  id: string;
  title: string;
  organisation: string;
  field: string;
  startMonth: string;
  endMonth: string;
  isCurrent: boolean;
  description: string;
  documents: D[];
};

/** Writes a date as YYYY-MM, or an empty string when there is none. */
function toMonth(date: Date | null): string {
  return date ? date.toISOString().slice(0, 7) : "";
}

/** Serializes an experience entry, mapping its documents for the reader. */
export function serializeExperienceEntry<D>(
  entry: ExperienceRecord,
  mapDocument: (document: ExperienceRecord["documents"][number]) => D,
): ExperienceEntryOutput<D> {
  return {
    id: entry.id,
    title: entry.title,
    organisation: entry.organisation,
    field: entry.field ?? "",
    startMonth: toMonth(entry.startDate),
    endMonth: entry.isCurrent ? "" : toMonth(entry.endDate),
    isCurrent: entry.isCurrent,
    description: entry.description,
    documents: entry.documents.map(mapDocument),
  };
}

/** Prisma include that loads an entry's documents in upload order. */
export const experienceInclude = {
  documents: {
    orderBy: { createdAt: "asc" as const },
    select: { id: true, name: true, type: true, size: true, status: true },
  },
};

/** Prisma ordering: most recent first; undated entries after dated ones, newest added first. */
export const experienceOrder = [
  { startDate: { sort: "desc" as const, nulls: "last" as const } },
  { createdAt: "desc" as const },
];
