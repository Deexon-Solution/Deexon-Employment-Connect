import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ApplicationService } from "./types";

export type * from "./types";

const USE_API = apiFor("seeker");
export const apply: ApplicationService["apply"] = USE_API ? http.apply : mock.apply;
export const withdraw: ApplicationService["withdraw"] = USE_API ? http.withdraw : mock.withdraw;
export const listApplications: ApplicationService["listApplications"] = USE_API
  ? http.listApplications
  : mock.listApplications;
export const getApplication: ApplicationService["getApplication"] = USE_API
  ? http.getApplication
  : mock.getApplication;
export const acceptOffer: ApplicationService["acceptOffer"] = USE_API
  ? http.acceptOffer
  : mock.acceptOffer;
export const declineOffer: ApplicationService["declineOffer"] = USE_API
  ? http.declineOffer
  : mock.declineOffer;
export const confirmPlacement: ApplicationService["confirmPlacement"] = USE_API
  ? http.confirmPlacement
  : mock.confirmPlacement;
export const getApplicationStatusLabel: ApplicationService["getApplicationStatusLabel"] = USE_API
  ? http.getApplicationStatusLabel
  : mock.getApplicationStatusLabel;
