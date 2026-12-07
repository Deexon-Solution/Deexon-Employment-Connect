import { skills } from "@/mocks/seeker";
import { mockUsers } from "@/mocks/users";
import { currentUserId, profileFor, store, wait } from "../helpers";
import type { ProfileService } from "./types";

export const getProfileCompleteness: ProfileService["getProfileCompleteness"] = (
  input = profileFor(),
) => {
  const missing: { key: string; label: string; href: string }[] = [];
  if (!input.experience.trim())
    missing.push({ key: "experience", label: "About your experience", href: "/seeker/profile" });
  if (input.skills.length === 0)
    missing.push({ key: "skills", label: "At least one skill", href: "/seeker/profile" });
  if (input.preferredCategories.length === 0)
    missing.push({ key: "categories", label: "Preferred categories", href: "/seeker/profile" });
  if (!input.education.trim() && !input.experience.trim())
    missing.push({ key: "education", label: "Education or experience", href: "/seeker/profile" });
  if (!input.needsAccommodation && input.accommodationSharing === "either")
    missing.push({
      key: "accommodation",
      label: "Accommodation preference",
      href: "/seeker/profile",
    });
  if (!input.availableFrom)
    missing.push({ key: "availability", label: "Available from date", href: "/seeker/profile" });
  if (!input.phone.trim())
    missing.push({ key: "phone", label: "Phone number", href: "/seeker/profile" });
  if (!input.location.trim())
    missing.push({ key: "location", label: "Location", href: "/seeker/profile" });
  if (!input.documents.some((item) => item.type === "CV" && item.status === "READY"))
    missing.push({ key: "cv", label: "A ready CV", href: "/seeker/profile" });
  return { percent: Math.round(((9 - missing.length) / 9) * 100), missing };
};

export const getProfile: ProfileService["getProfile"] = async () => wait(profileFor());

export const updateProfile: ProfileService["updateProfile"] = async (input) => {
  const next = { ...profileFor(), ...input };
  const userId = currentUserId();
  if (userId === store.profile.userId) {
    store.profile = next;
  } else {
    const user = mockUsers.find((item) => item.id === userId);
    if (user) user.seekerProfile = next;
  }
  return wait(next);
};

export const searchSkills: ProfileService["searchSkills"] = async (query) =>
  wait(skills.filter((skill) => skill.toLowerCase().includes(query.toLowerCase())).slice(0, 10));

export const listSkills: ProfileService["listSkills"] = async () =>
  wait([...skills].sort((a, b) => a.localeCompare(b)));
