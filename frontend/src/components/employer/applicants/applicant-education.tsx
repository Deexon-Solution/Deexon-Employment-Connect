import { formatPeriod } from "@/services/seeker/education";
import type { EducationEntry } from "@/types";

import { ApplicantDocumentLink } from "./applicant-document-link";

/** The applicant's schools and courses, most recent first, with their documents. */
export function ApplicantEducation({ entries }: { entries: EducationEntry[] }) {
  if (entries.length === 0) {
    return <p className="text-sm text-secondary">No education added.</p>;
  }
  return (
    <ol className="grid gap-3">
      {entries.map((entry) => (
        <li key={entry.id} className="grid gap-2 border-l-2 border-accent/50 pl-3">
          <div>
            <p className="m-0 text-sm font-bold">{entry.qualification}</p>
            <p className="m-0 text-sm">
              {entry.institution} · {entry.location}
            </p>
            <p className="m-0 text-[13px] text-secondary">{formatPeriod(entry)}</p>
          </div>
          {entry.details && (
            <p className="m-0 whitespace-pre-line text-[13px] text-secondary">{entry.details}</p>
          )}
          {entry.documents.length > 0 && (
            <ul className="grid gap-2">
              {entry.documents.map((document) => (
                <li key={document.id}>
                  <ApplicantDocumentLink document={document} />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
