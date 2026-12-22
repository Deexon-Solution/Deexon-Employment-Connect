import type { DocumentType, User } from "../../generated/prisma/client.js";
import { createFileToken } from "../../lib/file-token.js";
import {
  serializeEducationEntry,
  type EducationRecord,
} from "../education/education.serializer.js";
import {
  serializeExperienceEntry,
  type ExperienceRecord,
} from "../experience/experience.serializer.js";
import type { ApplicantOutput, SeekerDocumentOutput } from "./application-serializer.types.js";
import type { ApplicationWithRelations } from "./application-summary.js";
import { serializeApplicationForEmployer } from "./application-view.serializer.js";

type ApplicantApplication = ApplicationWithRelations & {
  seeker: User & {
    seekerProfile: {
      id: string;
      fullName: string;
      location: string | null;
      experience: string | null;
      education: string | null;
      needsAccommodation: boolean;
      accommodationSharing: string | null;
      skills: { skill: { name: string } }[];
      educationHistory: EducationRecord[];
      experienceHistory: ExperienceRecord[];
    } | null;
    documents: {
      id: string;
      name: string;
      type: DocumentType;
      size: number;
      status: string;
      educationEntryId: string | null;
      experienceEntryId: string | null;
    }[];
  };
};

/** Serializes a seeker's document with a short-lived signed view URL. */
export function serializeSeekerDocument(
  document: { id: string; name: string; type: DocumentType; size: number; status: string },
  ownerUserId: string,
): SeekerDocumentOutput {
  const { token } = createFileToken(document.id, ownerUserId);
  return {
    id: document.id,
    name: document.name,
    type: document.type,
    // Older clients read `kind`; the employer screens read `type`.
    kind: document.type,
    size: document.size,
    status: document.status,
    url: `/v1/files/${token}`,
  };
}

/** Serializes one applicant as the employer's Applicant type expects. */
export function serializeApplicant(application: ApplicantApplication): ApplicantOutput {
  const profile = application.seeker.seekerProfile;
  return {
    application: serializeApplicationForEmployer(application),
    seeker: {
      profileId: profile ? profile.id : "",
      fullName: profile ? profile.fullName : "",
      location: profile ? (profile.location ?? "") : "",
      skills: profile ? profile.skills.map((entry) => entry.skill.name) : [],
      experience: profile ? (profile.experience ?? "") : "",
      education: profile ? (profile.education ?? "") : "",
      needsAccommodation: profile ? profile.needsAccommodation : false,
      accommodationSharing: profile ? (profile.accommodationSharing ?? "either") : "either",
      documents: application.seeker.documents
        .filter((document) => document.type === "CV" || document.type === "CERTIFICATE")
        // Files attached to an education entry are shown with that entry.
        .filter((document) => document.educationEntryId === null)
        .filter((document) => document.experienceEntryId === null)
        .map((document) => serializeSeekerDocument(document, application.seekerId)),
      educationHistory: profile
        ? profile.educationHistory.map((entry) =>
            serializeEducationEntry(entry, (document) =>
              serializeSeekerDocument(document, application.seekerId),
            ),
          )
        : [],
      experienceHistory: profile
        ? profile.experienceHistory.map((entry) =>
            serializeExperienceEntry(entry, (document) =>
              serializeSeekerDocument(document, application.seekerId),
            ),
          )
        : [],
    },
  };
}
