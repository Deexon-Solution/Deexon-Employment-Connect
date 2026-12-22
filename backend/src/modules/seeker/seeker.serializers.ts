import type { DocumentStatus, DocumentType } from "../../generated/prisma/enums.js";
import {
  serializeEducationEntry,
  type EducationEntryOutput,
  type EducationRecord,
} from "../education/education.serializer.js";
import {
  serializeExperienceEntry,
  type ExperienceEntryOutput,
  type ExperienceRecord,
} from "../experience/experience.serializer.js";

/** A seeker document as returned by profile and document endpoints. */
export type SeekerDocumentOutput = {
  id: string;
  name: string;
  type: DocumentType;
  size: number;
  status: DocumentStatus;
};

/** The seeker profile shape returned by the API. */
export type SeekerProfileOutput = {
  id: string;
  userId: string;
  version: number;
  fullName: string;
  phone: string;
  location: string;
  email: string;
  needsAccommodation: boolean;
  accommodationSharing: "shared_ok" | "private_only" | "either";
  maxDistanceKind: "on_site" | "walking" | "km";
  maxDistanceKm: number;
  availableFrom: string;
  education: string;
  experience: string;
  skills: string[];
  preferredCategories: string[];
  documents: SeekerDocumentOutput[];
  /** Schools and courses, most recent first, each with its supporting documents. */
  educationHistory: EducationEntryOutput<SeekerDocumentOutput>[];
  /** Work and skills, most recent first, each with its supporting documents. */
  experienceHistory: ExperienceEntryOutput<SeekerDocumentOutput>[];
};

/** A completeness gap with the label and page the client should show. */
export type CompletenessGap = { key: string; label: string; href: string };

/** Profile completeness score and the gaps still to fill. */
export type ProfileCompleteness = { percent: number; missing: CompletenessGap[] };

/** Relations required to serialize a seeker profile. */
export type ProfileRecord = {
  id: string;
  userId: string;
  version: number;
  fullName: string;
  phone: string | null;
  location: string | null;
  experience: string | null;
  education: string | null;
  needsAccommodation: boolean;
  accommodationSharing: string | null;
  maxDistanceKind: string | null;
  maxDistanceKm: number | null;
  availableFrom: Date | null;
  preferredCategories: string[];
};

/** A user loaded with the relations needed to build a seeker profile. */
export type ProfileUser = {
  email: string;
  seekerProfile:
    | (ProfileRecord & {
        skills: { skill: { name: string } }[];
        educationHistory: EducationRecord[];
        experienceHistory: ExperienceRecord[];
      })
    | null;
  documents: SeekerDocumentOutput[];
};

const seekerKinds = new Set<DocumentType>(["CV", "CERTIFICATE"]);

/** Serializes a user's seeker profile, defaulting nullable columns for the client. */
export function serializeSeekerProfile(user: ProfileUser): SeekerProfileOutput {
  const profile = user.seekerProfile;
  if (!profile) {
    throw new Error("Seeker profile is missing.");
  }
  return {
    id: profile.id,
    userId: profile.userId,
    version: profile.version,
    fullName: profile.fullName,
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    email: user.email,
    needsAccommodation: profile.needsAccommodation,
    accommodationSharing: (profile.accommodationSharing ?? "either") as
      "shared_ok" | "private_only" | "either",
    maxDistanceKind: (profile.maxDistanceKind ?? "km") as "on_site" | "walking" | "km",
    maxDistanceKm: profile.maxDistanceKm ?? 0,
    availableFrom: profile.availableFrom ? profile.availableFrom.toISOString().slice(0, 10) : "",
    education: profile.education ?? "",
    experience: profile.experience ?? "",
    skills: profile.skills.map((entry) => entry.skill.name),
    preferredCategories: profile.preferredCategories,
    documents: user.documents.filter((document) => seekerKinds.has(document.type)),
    educationHistory: profile.educationHistory.map((entry) =>
      serializeEducationEntry(entry, (document) => document),
    ),
    experienceHistory: profile.experienceHistory.map((entry) =>
      serializeExperienceEntry(entry, (document) => document),
    ),
  };
}

/** Builds the nine profile completeness checks used by the seeker dashboard. */
export function buildCompleteness(profile: SeekerProfileOutput): ProfileCompleteness {
  const missing: CompletenessGap[] = [];
  const add = (key: string, label: string) => missing.push({ key, label, href: "/seeker/profile" });
  const hasExperience = profile.experienceHistory.length > 0 || profile.experience.trim() !== "";
  if (!hasExperience) add("experience", "About your experience");
  if (profile.skills.length === 0) add("skills", "At least one skill");
  if (profile.preferredCategories.length === 0) add("categories", "Preferred categories");
  const hasEducation = profile.educationHistory.length > 0 || profile.education.trim() !== "";
  if (!hasEducation && !hasExperience) {
    add("education", "Education or experience");
  }
  if (!profile.needsAccommodation && profile.accommodationSharing === "either") {
    add("accommodation", "Accommodation preference");
  }
  if (!profile.availableFrom) add("availability", "Available from date");
  if (!profile.phone.trim()) add("phone", "Phone number");
  if (!profile.location.trim()) add("location", "Location");
  if (!profile.documents.some((item) => item.type === "CV" && item.status === "READY")) {
    add("cv", "A ready CV");
  }
  return { percent: Math.round(((9 - missing.length) / 9) * 100), missing };
}
