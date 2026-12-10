import { stageForStatus } from "@/lib/pipeline";
import { interviewSchema, offerSchema } from "@/schemas/employer";
import { wait } from "@/services/seeker/helpers";
import { validate } from "../helpers";
import { requireEmployer } from "../profile/store";
import { requireOwnedVacancy } from "../vacancies/store";
import {
  hasPlacement,
  placementSnapshot,
  preparePlacement,
  recordEmployerConfirmation,
} from "./placements";
import {
  applicantSnapshot,
  applicationsFor,
  assertTransition,
  hasInterview,
  hasOffer,
  notifyApplicant,
  recordEvent,
  requireOwnedApplication,
} from "./store";
import type { EmployerApplicantService } from "./types";

export const listApplicants: EmployerApplicantService["listApplicants"] = async (filters = {}) => {
  const { vacancyId, stage } = filters;
  const employerId = requireEmployer().id;
  if (vacancyId) {
    requireOwnedVacancy(vacancyId, employerId);
  }
  const applications = applicationsFor(employerId).filter(
    (item) =>
      (!vacancyId || item.vacancyId === vacancyId) &&
      (!stage || stageForStatus(item.status) === stage),
  );
  return wait(applications.map(applicantSnapshot));
};

export const getApplicant: EmployerApplicantService["getApplicant"] = async (id) =>
  wait(applicantSnapshot(requireOwnedApplication(id)));

export const moveApplication: EmployerApplicantService["moveApplication"] = async (
  id,
  to,
  note,
) => {
  const application = requireOwnedApplication(id);
  assertTransition(application, to);
  if (to !== "UNDER_REVIEW" && to !== "SHORTLISTED" && to !== "REJECTED") {
    throw new Error("Use the interview, offer or placement action to update this application.");
  }

  const messages = {
    UNDER_REVIEW: ["Application under review", "The employer is reviewing your application."],
    SHORTLISTED: ["Application shortlisted", "The employer has shortlisted your application."],
    REJECTED: ["Application not selected", "The employer did not select your application."],
  } as const;
  const [title, message] = messages[to];
  recordEvent(application, to, note);
  notifyApplicant(application, title, message);
  return wait(applicantSnapshot(application));
};

export const scheduleInterview: EmployerApplicantService["scheduleInterview"] = async (
  id,
  input,
) => {
  const application = requireOwnedApplication(id);
  const rescheduled = application.status === "INTERVIEW_SCHEDULED";
  if (!rescheduled) {
    assertTransition(application, "INTERVIEW_SCHEDULED");
  }
  const interview = validate(interviewSchema, input);
  application.interview = interview;
  recordEvent(application, "INTERVIEW_SCHEDULED");
  notifyApplicant(
    application,
    rescheduled ? "Interview rescheduled" : "Interview scheduled",
    "Open your application to see the interview details.",
  );
  return wait(applicantSnapshot({ ...application, interview }));
};

export const markInterviewCompleted: EmployerApplicantService["markInterviewCompleted"] = async (
  id,
) => {
  const application = requireOwnedApplication(id);
  assertTransition(application, "INTERVIEW_COMPLETED");
  if (!hasInterview(application)) {
    throw new Error("Schedule an interview before marking it completed.");
  }
  recordEvent(application, "INTERVIEW_COMPLETED");
  notifyApplicant(
    application,
    "Interview completed",
    "The employer marked your interview as completed.",
  );
  return wait(applicantSnapshot(application));
};

export const makeOffer: EmployerApplicantService["makeOffer"] = async (id, input) => {
  const application = requireOwnedApplication(id);
  assertTransition(application, "OFFER");
  const offer = { ...validate(offerSchema, input), id: `offer-${crypto.randomUUID()}` };
  application.offer = offer;
  preparePlacement(application);
  recordEvent(application, "OFFER");
  notifyApplicant(
    application,
    "You have a job offer",
    "Open your application to review the offer.",
  );
  return wait(applicantSnapshot({ ...application, offer }));
};

export const confirmPlacementAsEmployer: EmployerApplicantService["confirmPlacementAsEmployer"] =
  async (id) => {
    const application = requireOwnedApplication(id);
    if (!hasPlacement(application)) {
      throw new Error("The seeker must accept the offer before you can confirm the placement.");
    }
    assertTransition(application, "PLACEMENT");
    if (recordEmployerConfirmation(application)) {
      recordEvent(application, "PLACEMENT");
      notifyApplicant(
        application,
        "Employer confirmed placement",
        "The employer confirmed that you started work.",
      );
    }
    return wait(placementSnapshot(application));
  };

export const listInterviews: EmployerApplicantService["listInterviews"] = async () =>
  wait(applicationsFor(requireEmployer().id).filter(hasInterview).map(applicantSnapshot));

export const listOffers: EmployerApplicantService["listOffers"] = async () =>
  wait(applicationsFor(requireEmployer().id).filter(hasOffer).map(applicantSnapshot));

export const listPlacements: EmployerApplicantService["listPlacements"] = async () =>
  wait(applicationsFor(requireEmployer().id).filter(hasPlacement).map(placementSnapshot));
