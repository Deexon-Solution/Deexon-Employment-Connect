import { Chip } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import type { Applicant } from "@/types";

import { getRoomNeedDetail } from "./applicant-labels";
import { ApplicantPanelSection } from "./applicant-panel-section";

type ApplicantSummarySectionsProps = {
  /** Supplies the profile facts shown in the applicant panel. */
  applicant: Applicant;
};

/** Shows the applicant's experience, skills, room needs, and documents. */
export function ApplicantSummarySections({ applicant }: ApplicantSummarySectionsProps) {
  const { seeker } = applicant;
  const documents = seeker.documents;

  return (
    <div className="grid gap-5">
      <ApplicantPanelSection title="ABOUT">
        <p className="text-sm leading-6 text-secondary">
          {seeker.experience || "No summary provided."}
        </p>
        {seeker.education && <p className="text-sm text-secondary">{seeker.education}</p>}
      </ApplicantPanelSection>

      <ApplicantPanelSection title="SKILLS">
        {seeker.skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {seeker.skills.map((skill) => (
              <Chip key={skill} compact>
                {skill}
              </Chip>
            ))}
          </div>
        ) : (
          <p className="text-sm text-secondary">No skills listed.</p>
        )}
      </ApplicantPanelSection>

      <ApplicantPanelSection title="ACCOMMODATION NEEDS">
        <p className="text-sm">{getRoomNeedDetail(seeker)}</p>
      </ApplicantPanelSection>

      <ApplicantPanelSection title="DOCUMENTS">
        {documents.length > 0 ? (
          <ul className="grid gap-2">
            {documents.map((document) => (
              <li
                key={document.id}
                className={cn(
                  "flex min-h-11 flex-wrap items-center justify-between gap-2",
                  "border border-border px-3 py-2 text-[13px]",
                )}
              >
                <span className="min-w-0 break-words">{document.name}</span>
                <span className="text-secondary">
                  {document.type} · {formatFileSize(document.size)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-secondary">No documents uploaded.</p>
        )}
      </ApplicantPanelSection>
    </div>
  );
}

/** Rounds the mock file size to whole kilobytes for this compact row. */
function formatFileSize(size: number) {
  return `${Math.round(size / 1000)} KB`;
}
