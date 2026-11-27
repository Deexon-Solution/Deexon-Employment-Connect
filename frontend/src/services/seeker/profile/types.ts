import type { SeekerProfile } from "@/types";

export type ProfileCompleteness = {
  percent: number;
  missing: Array<{ key: string; label: string; href: string }>;
};

export type ProfileService = {
  getProfileCompleteness: (input?: SeekerProfile) => ProfileCompleteness;
  getProfile: () => Promise<SeekerProfile>;
  updateProfile: (input: Partial<SeekerProfile>) => Promise<SeekerProfile>;
  searchSkills: (query: string) => Promise<string[]>;
  listSkills: () => Promise<string[]>;
};
