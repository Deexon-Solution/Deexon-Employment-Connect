import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ProfileService } from "./types";

export type * from "./types";

export const getProfileCompleteness: ProfileService["getProfileCompleteness"] = USE_MOCKS
  ? mock.getProfileCompleteness
  : http.getProfileCompleteness;
export const getProfile: ProfileService["getProfile"] = USE_MOCKS
  ? mock.getProfile
  : http.getProfile;
export const updateProfile: ProfileService["updateProfile"] = USE_MOCKS
  ? mock.updateProfile
  : http.updateProfile;
export const searchSkills: ProfileService["searchSkills"] = USE_MOCKS
  ? mock.searchSkills
  : http.searchSkills;
export const listSkills: ProfileService["listSkills"] = USE_MOCKS
  ? mock.listSkills
  : http.listSkills;
