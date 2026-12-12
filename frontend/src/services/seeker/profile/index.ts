import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ProfileService } from "./types";

export type * from "./types";

export const getProfileCompleteness: ProfileService["getProfileCompleteness"] =
  http.getProfileCompleteness;

const USE_API = apiFor("seeker");
export const getProfile: ProfileService["getProfile"] = USE_API ? http.getProfile : mock.getProfile;
export const updateProfile: ProfileService["updateProfile"] = USE_API
  ? http.updateProfile
  : mock.updateProfile;
export const searchSkills: ProfileService["searchSkills"] = USE_API
  ? http.searchSkills
  : mock.searchSkills;
export const listSkills: ProfileService["listSkills"] = USE_API ? http.listSkills : mock.listSkills;
