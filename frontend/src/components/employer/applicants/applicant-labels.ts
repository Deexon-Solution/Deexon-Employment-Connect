import type { Applicant, Interview } from "@/types";

const sharingLabels = {
  shared_ok: "Happy to share",
  private_only: "Private room only",
  either: "Shared or private",
} as const;

/** Shortens the room need to the label used in the applicants table. */
export function getRoomNeedLabel(seeker: Applicant["seeker"]) {
  return seeker.needsAccommodation ? "Needs a room" : "No room needed";
}

/** Explains the room need and sharing preference inside the applicant panel. */
export function getRoomNeedDetail(seeker: Applicant["seeker"]) {
  if (!seeker.needsAccommodation) {
    return "No accommodation needed.";
  }
  return `Needs a room. ${sharingLabels[seeker.accommodationSharing]}.`;
}

/** Maps stored interview modes to the words shown to the employer. */
export const INTERVIEW_MODE_LABELS: Record<Interview["mode"], string> = {
  VIDEO: "Video call",
  PHONE: "Phone call",
  IN_PERSON: "In person",
};

/** Builds initials for an applicant avatar from the first two name parts. */
export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Converts a stored date or timestamp into the value a date input expects. */
export function toDateInput(value?: string) {
  return value ? value.slice(0, 10) : "";
}
