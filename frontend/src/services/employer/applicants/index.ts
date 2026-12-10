import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerApplicantService } from "./types";

export type * from "./types";

export const listApplicants: EmployerApplicantService["listApplicants"] = USE_MOCKS
  ? mock.listApplicants
  : http.listApplicants;
export const getApplicant: EmployerApplicantService["getApplicant"] = USE_MOCKS
  ? mock.getApplicant
  : http.getApplicant;
export const moveApplication: EmployerApplicantService["moveApplication"] = USE_MOCKS
  ? mock.moveApplication
  : http.moveApplication;
export const scheduleInterview: EmployerApplicantService["scheduleInterview"] = USE_MOCKS
  ? mock.scheduleInterview
  : http.scheduleInterview;
export const markInterviewCompleted: EmployerApplicantService["markInterviewCompleted"] = USE_MOCKS
  ? mock.markInterviewCompleted
  : http.markInterviewCompleted;
export const makeOffer: EmployerApplicantService["makeOffer"] = USE_MOCKS
  ? mock.makeOffer
  : http.makeOffer;
export const confirmPlacementAsEmployer: EmployerApplicantService["confirmPlacementAsEmployer"] =
  USE_MOCKS ? mock.confirmPlacementAsEmployer : http.confirmPlacementAsEmployer;
export const listInterviews: EmployerApplicantService["listInterviews"] = USE_MOCKS
  ? mock.listInterviews
  : http.listInterviews;
export const listOffers: EmployerApplicantService["listOffers"] = USE_MOCKS
  ? mock.listOffers
  : http.listOffers;
export const listPlacements: EmployerApplicantService["listPlacements"] = USE_MOCKS
  ? mock.listPlacements
  : http.listPlacements;
