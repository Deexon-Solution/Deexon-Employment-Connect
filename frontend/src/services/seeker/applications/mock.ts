import { employers, vacancies } from "@/mocks/seeker";
import { canTransition } from "@/lib/status-transitions";
import { NotFoundError } from "@/lib/errors";
import { currentUserId, isClosed, isOwnVacancy, profileFor, store, wait } from "../helpers";
import type { Application } from "@/types";
import type { ApplicationService } from "./types";

function withVacancy(application: Application): Application {
  const vacancy = vacancies.find((item) => item.id === application.vacancyId);
  if (!vacancy) {
    throw new NotFoundError("Vacancy not found.");
  }

  const employer = employers.find((item) => item.id === vacancy.employerId);
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }

  return { ...application, vacancy: { ...vacancy, employer } };
}

export const apply: ApplicationService["apply"] = async (vacancyId) => {
  const seekerId = currentUserId();
  const vacancy = vacancies.find((item) => item.id === vacancyId);
  if (!vacancy) throw new NotFoundError("Vacancy not found.");
  if (isClosed(vacancy)) throw new Error("This vacancy is closed.");
  if (isOwnVacancy(vacancy)) throw new Error("You cannot apply to your own employer's vacancy");
  const seeker = profileFor();
  const missing: string[] = [];
  if (!seeker.phone.trim()) missing.push("Phone number");
  if (!seeker.location.trim()) missing.push("Location");
  if (seeker.skills.length === 0) missing.push("At least one skill");
  if (!seeker.documents.some((item) => item.type === "CV" && item.status === "READY"))
    missing.push("A ready CV");
  if (missing.length)
    throw new Error(`Complete your profile before applying. Missing: ${missing.join(", ")}.`);
  if (store.applications.some((item) => item.vacancyId === vacancyId && item.seekerId === seekerId))
    throw new Error("You have already applied to this vacancy.");
  const item: Application = {
    id: `app-${Date.now()}`,
    vacancyId,
    seekerId,
    status: "SUBMITTED",
    appliedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    statusHistory: [{ status: "SUBMITTED", date: new Date().toISOString() }],
  };
  store.applications = [item, ...store.applications];
  return wait(item);
};

export const withdraw: ApplicationService["withdraw"] = async (applicationId) => {
  const item = store.applications.find((application) => application.id === applicationId);
  if (!item) throw new NotFoundError("Application not found.");
  if (!canTransition(item.status, "WITHDRAWN"))
    throw new Error("This application can no longer be withdrawn.");
  item.status = "WITHDRAWN";
  item.updatedAt = new Date().toISOString();
  return wait(item);
};

export const listApplications: ApplicationService["listApplications"] = async () => {
  const seekerId = currentUserId();
  return wait(store.applications.filter((item) => item.seekerId === seekerId).map(withVacancy));
};

export const getApplication: ApplicationService["getApplication"] = async (id) => {
  const item = store.applications.find((application) => application.id === id);
  if (!item) throw new NotFoundError("Application not found.");
  return wait(withVacancy(item));
};

export const acceptOffer: ApplicationService["acceptOffer"] = async (id) => {
  const item = store.applications.find((application) => application.id === id);
  if (!item?.offer) throw new Error("Offer not found.");
  if (item.status !== "OFFER" || !canTransition(item.status, "PLACEMENT"))
    throw new Error("This offer can no longer be accepted.");
  item.status = "PLACEMENT";
  item.placement = { id: `placement-${id}`, confirmed: false };
  item.updatedAt = new Date().toISOString();
  return wait(item);
};

export const declineOffer: ApplicationService["declineOffer"] = async (id) => {
  const item = store.applications.find((application) => application.id === id);
  if (!item?.offer) throw new Error("Offer not found.");
  if (item.status !== "OFFER" || !canTransition(item.status, "OFFER_DECLINED"))
    throw new Error("This offer can no longer be declined.");
  item.status = "OFFER_DECLINED";
  item.updatedAt = new Date().toISOString();
  return wait(item);
};

export const confirmPlacement: ApplicationService["confirmPlacement"] = async (id) => {
  const item = store.applications.find((application) => application.id === id);
  if (!item?.placement) throw new Error("Placement not found.");
  if (item.placement.confirmed) throw new Error("This placement is already confirmed.");
  if (item.status !== "PLACEMENT" || !canTransition(item.status, "PLACEMENT"))
    throw new Error("This placement can no longer be confirmed.");
  item.placement.confirmed = true;
  item.placement.confirmedAt = new Date().toISOString();
  item.updatedAt = new Date().toISOString();
  return wait(item);
};

export const getApplicationStatusLabel: ApplicationService["getApplicationStatusLabel"] = (
  status,
) => status.replaceAll("_", " ");
