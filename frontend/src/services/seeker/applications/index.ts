import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ApplicationService } from "./types";

export type * from "./types";

export const apply: ApplicationService["apply"] = USE_MOCKS ? mock.apply : http.apply;
export const withdraw: ApplicationService["withdraw"] = USE_MOCKS ? mock.withdraw : http.withdraw;
export const listApplications: ApplicationService["listApplications"] = USE_MOCKS
  ? mock.listApplications
  : http.listApplications;
export const getApplication: ApplicationService["getApplication"] = USE_MOCKS
  ? mock.getApplication
  : http.getApplication;
export const acceptOffer: ApplicationService["acceptOffer"] = USE_MOCKS
  ? mock.acceptOffer
  : http.acceptOffer;
export const declineOffer: ApplicationService["declineOffer"] = USE_MOCKS
  ? mock.declineOffer
  : http.declineOffer;
export const confirmPlacement: ApplicationService["confirmPlacement"] = USE_MOCKS
  ? mock.confirmPlacement
  : http.confirmPlacement;
export const getApplicationStatusLabel: ApplicationService["getApplicationStatusLabel"] = USE_MOCKS
  ? mock.getApplicationStatusLabel
  : http.getApplicationStatusLabel;
