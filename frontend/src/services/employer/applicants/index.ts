import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerApplicantService } from "./types";

export type * from "./types";

const USE_API = apiFor("employer");
export const listApplicants: EmployerApplicantService["listApplicants"] = USE_API
  ? http.listApplicants
  : mock.listApplicants;
export const getApplicant: EmployerApplicantService["getApplicant"] = USE_API
  ? http.getApplicant
  : mock.getApplicant;
export const moveApplication: EmployerApplicantService["moveApplication"] = USE_API
  ? http.moveApplication
  : mock.moveApplication;
export const scheduleInterview: EmployerApplicantService["scheduleInterview"] = USE_API
  ? http.scheduleInterview
  : mock.scheduleInterview;
export const markInterviewCompleted: EmployerApplicantService["markInterviewCompleted"] = USE_API
  ? http.markInterviewCompleted
  : mock.markInterviewCompleted;
export const makeOffer: EmployerApplicantService["makeOffer"] = USE_API
  ? http.makeOffer
  : mock.makeOffer;
export const confirmPlacementAsEmployer: EmployerApplicantService["confirmPlacementAsEmployer"] =
  USE_API ? http.confirmPlacementAsEmployer : mock.confirmPlacementAsEmployer;
export const listInterviews: EmployerApplicantService["listInterviews"] = USE_API
  ? http.listInterviews
  : mock.listInterviews;
export const listOffers: EmployerApplicantService["listOffers"] = USE_API
  ? http.listOffers
  : mock.listOffers;
export const listPlacements: EmployerApplicantService["listPlacements"] = USE_API
  ? http.listPlacements
  : mock.listPlacements;
