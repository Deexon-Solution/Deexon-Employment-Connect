import { apiRequest } from "@/lib/api";
import { seekerProfileSchema, skillsResponseSchema } from "@/schemas/contracts";
import type { SeekerProfile } from "@/types";
import type { ProfileService } from "./types";

export const getProfileCompleteness: ProfileService["getProfileCompleteness"] = (input) => {
  const profile = input;
  if (!profile) {
    return { percent: 0, missing: [] };
  }
  const missing: { key: string; label: string; href: string }[] = [];
  const hasExperience =
    (profile.experienceHistory?.length ?? 0) > 0 || profile.experience.trim() !== "";
  if (!hasExperience)
    missing.push({ key: "experience", label: "Work experience", href: "/seeker/profile" });
  if (profile.skills.length === 0)
    missing.push({ key: "skills", label: "At least one skill", href: "/seeker/profile" });
  if (profile.preferredCategories.length === 0)
    missing.push({ key: "categories", label: "Preferred categories", href: "/seeker/profile" });
  const hasEducation =
    (profile.educationHistory?.length ?? 0) > 0 || profile.education.trim() !== "";
  if (!hasEducation && !hasExperience)
    missing.push({ key: "education", label: "Education or experience", href: "/seeker/profile" });
  if (!profile.needsAccommodation && profile.accommodationSharing === "either")
    missing.push({
      key: "accommodation",
      label: "Accommodation preference",
      href: "/seeker/profile",
    });
  if (!profile.availableFrom)
    missing.push({ key: "availability", label: "Available from date", href: "/seeker/profile" });
  if (!profile.phone.trim())
    missing.push({ key: "phone", label: "Phone number", href: "/seeker/profile" });
  if (!profile.location.trim())
    missing.push({ key: "location", label: "Location", href: "/seeker/profile" });
  if (!profile.documents.some((item) => item.type === "CV" && item.status === "READY"))
    missing.push({ key: "cv", label: "A ready CV", href: "/seeker/profile" });
  return { percent: Math.round(((9 - missing.length) / 9) * 100), missing };
};

export const getProfile: ProfileService["getProfile"] = async () =>
  apiRequest("/v1/me/seeker-profile", undefined, seekerProfileSchema);

export const updateProfile: ProfileService["updateProfile"] = async (
  input: Partial<SeekerProfile>,
) =>
  apiRequest(
    "/v1/me/seeker-profile",
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
    seekerProfileSchema,
  );

export const searchSkills: ProfileService["searchSkills"] = async (query) => {
  const data = await apiRequest(
    `/v1/skills?q=${encodeURIComponent(query)}&limit=10`,
    undefined,
    skillsResponseSchema,
  );
  return data.items;
};

export const listSkills: ProfileService["listSkills"] = async () => {
  const data = await apiRequest("/v1/skills", undefined, skillsResponseSchema);
  return data.items;
};
