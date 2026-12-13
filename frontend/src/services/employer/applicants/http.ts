import { apiRequest } from "@/lib/api";
import {
  applicantSchema,
  employerInterviewSchema,
  employerOfferSchema,
  employerPlacementSchema,
} from "@/schemas/employer";
import { employerPath, getEmployerPage } from "../http";
import type { EmployerApplicantService } from "./types";

export const listApplicants: EmployerApplicantService["listApplicants"] = (filters = {}) =>
  getEmployerPage(employerPath("applications"), applicantSchema, filters);

export const getApplicant: EmployerApplicantService["getApplicant"] = (id) =>
  apiRequest(employerPath("applications", id), undefined, applicantSchema);

export const moveApplication: EmployerApplicantService["moveApplication"] = (id, to, note) =>
  apiRequest(
    employerPath("applications", id, "status"),
    { method: "PATCH", body: JSON.stringify({ to, note }) },
    applicantSchema,
  );

export const scheduleInterview: EmployerApplicantService["scheduleInterview"] = (id, input) =>
  apiRequest(
    employerPath("applications", id, "interview"),
    { method: "PUT", body: JSON.stringify(input) },
    employerInterviewSchema,
  );

export const markInterviewCompleted: EmployerApplicantService["markInterviewCompleted"] = (id) =>
  apiRequest(
    employerPath("applications", id, "interview", "complete"),
    { method: "POST" },
    employerInterviewSchema,
  );

export const makeOffer: EmployerApplicantService["makeOffer"] = (id, input) =>
  apiRequest(
    employerPath("applications", id, "offer"),
    { method: "POST", body: JSON.stringify(input) },
    employerOfferSchema,
  );

export const confirmPlacementAsEmployer: EmployerApplicantService["confirmPlacementAsEmployer"] = (
  id,
) =>
  apiRequest(
    employerPath("applications", id, "placement", "confirm"),
    { method: "POST" },
    employerPlacementSchema,
  );

export const listInterviews: EmployerApplicantService["listInterviews"] = () =>
  getEmployerPage(employerPath("applications", "interviews"), employerInterviewSchema);

export const listOffers: EmployerApplicantService["listOffers"] = () =>
  getEmployerPage(employerPath("applications", "offers"), employerOfferSchema);

export const listPlacements: EmployerApplicantService["listPlacements"] = () =>
  getEmployerPage(employerPath("applications", "placements"), employerPlacementSchema);
