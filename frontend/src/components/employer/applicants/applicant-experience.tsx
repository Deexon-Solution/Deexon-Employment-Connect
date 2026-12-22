import { formatPeriod } from "@/lib/history-period";
import type { ExperienceEntry } from "@/types";

import { ApplicantDocumentLink } from "./applicant-document-link";

/** The applicant's jobs and skills, most recent first, with their files. */
export function ApplicantExperience({ entries }: { entries: ExperienceEntry[] }) {
  if (entries.length === 0) {
    return <p className="text-sm text-secondary">No experience added.</p>;
  }
  return (
    <ol className="grid gap-3">
      {entries.map((entry) => (
        <li key={entry.id} className="grid gap-2 border-l-2 border-accent/50 pl-3">
          <div>
            <p className="m-0 text-sm font-bold">{entry.title}</p>
            <p className="m-0 text-sm">
              {entry.field ? `${entry.organisation} · ${entry.field}` : entry.organisation}
            </p>
            {formatPeriod(entry) && (
              <p className="m-0 text-[13px] text-secondary">{formatPeriod(entry)}</p>
            )}
          </div>
          {entry.description && (
            <p className="m-0 whitespace-pre-line text-[13px] text-secondary">
              {entry.description}
            </p>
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
