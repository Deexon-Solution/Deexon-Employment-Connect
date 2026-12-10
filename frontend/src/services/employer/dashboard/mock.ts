import { DAY_MS } from "@/lib/constants";
import { nigeriaDate } from "@/schemas/employer-dates";
import { wait } from "@/services/seeker/helpers";
import type { EmployerDashboard } from "@/types";
import { confirmationsFor, hasPlacement } from "../applicants/placements";
import { applicationsFor, hasInterview } from "../applicants/store";
import { requireEmployer } from "../profile/store";
import { vacanciesFor } from "../vacancies/store";
import type { EmployerDashboardService } from "./types";

function interviewDay(date: string) {
  return date.length === 10 ? date : nigeriaDate(new Date(date));
}

function weekFor(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  const monday = date.getTime() - daysSinceMonday * DAY_MS;
  return {
    start: new Date(monday).toISOString().slice(0, 10),
    end: new Date(monday + 7 * DAY_MS).toISOString().slice(0, 10),
  };
}

function quantity(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export const getEmployerDashboard: EmployerDashboardService["getEmployerDashboard"] = async () => {
  const employerId = requireEmployer().id;
  const jobs = vacanciesFor(employerId);
  const applications = applicationsFor(employerId);
  const today = nigeriaDate();
  const week = weekFor(today);
  const scheduledDays = applications
    .filter(hasInterview)
    .filter((item) => item.status === "INTERVIEW_SCHEDULED")
    .map(({ interview }) => interviewDay(interview.date));
  const counts = {
    liveJobs: jobs.filter(
      (job) => job.moderationStatus === "LIVE" && interviewDay(job.closingDate) >= today,
    ).length,
    inReview: jobs.filter((job) => job.moderationStatus === "PENDING_REVIEW").length,
    newApplicants: applications.filter((item) => item.status === "SUBMITTED").length,
    interviewsThisWeek: scheduledDays.filter((day) => day >= week.start && day < week.end).length,
    offersWaiting: applications.filter((item) => item.status === "OFFER").length,
    placementsToConfirm: applications
      .filter(hasPlacement)
      .filter(({ placement }) => !confirmationsFor(placement).employer).length,
  };

  const interviewsToday = scheduledDays.filter((day) => day === today).length;
  const attention: EmployerDashboard["attention"] = [];
  if (counts.newApplicants) {
    attention.push({
      kind: "new_applicants",
      label: quantity(counts.newApplicants, "new applicant"),
      href: "/employer/applicants?stage=NEW",
    });
  }
  if (interviewsToday) {
    attention.push({
      kind: "interviews_today",
      label: `${quantity(interviewsToday, "interview")} today`,
      href: "/employer/interviews",
    });
  }
  if (counts.offersWaiting) {
    attention.push({
      kind: "offers_waiting",
      label: `${quantity(counts.offersWaiting, "offer")} waiting for a response`,
      href: "/employer/offers",
    });
  }
  if (counts.placementsToConfirm) {
    attention.push({
      kind: "placements_to_confirm",
      label: `${quantity(counts.placementsToConfirm, "placement")} to confirm`,
      href: "/employer/placements",
    });
  }
  for (const job of jobs.filter((item) => item.moderationStatus === "CHANGES_REQUESTED")) {
    attention.push({
      kind: "changes_requested",
      label: `${job.title} needs changes before it can go live`,
      href: `/employer/jobs/${encodeURIComponent(job.id)}`,
    });
  }
  return wait({ counts, attention });
};
