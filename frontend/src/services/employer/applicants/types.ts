import type {
  Applicant,
  ApplicationStatus,
  EmployerInterview,
  EmployerOffer,
  EmployerPlacement,
  Interview,
  OfferInput,
  PipelineStage,
} from "@/types";

export type ApplicantFilters = { vacancyId?: string; stage?: PipelineStage };

export type EmployerApplicantService = {
  listApplicants: (filters?: ApplicantFilters) => Promise<Applicant[]>;
  getApplicant: (applicationId: string) => Promise<Applicant>;
  moveApplication: (
    applicationId: string,
    to: ApplicationStatus,
    note?: string,
  ) => Promise<Applicant>;
  scheduleInterview: (applicationId: string, input: Interview) => Promise<EmployerInterview>;
  markInterviewCompleted: (applicationId: string) => Promise<EmployerInterview>;
  makeOffer: (applicationId: string, input: OfferInput) => Promise<EmployerOffer>;
  confirmPlacementAsEmployer: (applicationId: string) => Promise<EmployerPlacement>;
  listInterviews: () => Promise<EmployerInterview[]>;
  listOffers: () => Promise<EmployerOffer[]>;
  listPlacements: () => Promise<EmployerPlacement[]>;
};
