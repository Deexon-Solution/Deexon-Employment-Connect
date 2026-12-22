import { Chip } from "@/components/ui";
import type { Applicant } from "@/types";

import { ApplicantDocumentLink } from "./applicant-document-link";
import { ApplicantEducation } from "./applicant-education";
import { ApplicantExperience } from "./applicant-experience";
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
      <ApplicantPanelSection title="About">
        <p className="text-sm leading-6 text-secondary">
          {seeker.experience || "No summary provided."}
        </p>
        {seeker.education && <p className="text-sm text-secondary">{seeker.education}</p>}
      </ApplicantPanelSection>

      <ApplicantPanelSection title="Skills">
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

      <ApplicantPanelSection title="Accommodation needs">
        <p className="text-sm">{getRoomNeedDetail(seeker)}</p>
      </ApplicantPanelSection>

      <ApplicantPanelSection title="Experience">
        <ApplicantExperience entries={seeker.experienceHistory} />
      </ApplicantPanelSection>

      <ApplicantPanelSection title="Education">
        <ApplicantEducation entries={seeker.educationHistory} />
      </ApplicantPanelSection>

      <ApplicantPanelSection title="Documents">
        {documents.length > 0 ? (
          <ul className="grid gap-2">
            {documents.map((document) => (
              <li key={document.id}>
                <ApplicantDocumentLink document={document} />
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
