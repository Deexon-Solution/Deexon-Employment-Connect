import { DAY_MS } from "@/lib/constants";
import { nigeriaDate } from "@/schemas/employer-dates";
import type { Applicant } from "@/types";

const DAYS_PER_WEEK = 7;
const ISO_DAY_LENGTH = "YYYY-MM-DD".length;

/** Finds the start of the Monday–Sunday week using the Nigerian calendar date. */
function getWeekStart(today: string) {
  const day = new Date(`${today}T00:00:00Z`);
  const daysSinceMonday = (day.getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  return new Date(day.getTime() - daysSinceMonday * DAY_MS).toISOString().slice(0, ISO_DAY_LENGTH);
}

/** Counts each person once, even if they applied to multiple jobs this week. */
export function countWeeklyApplicants(applicants: Applicant[], today = nigeriaDate()) {
  const from = getWeekStart(today);
  const seekers = new Set<string>();

  for (const { application } of applicants) {
    const { appliedAt, seekerId } = application;
    const day = appliedAt.length === ISO_DAY_LENGTH ? appliedAt : nigeriaDate(new Date(appliedAt));
    if (day >= from && day <= today) {
      seekers.add(seekerId);
    }
  }

  return seekers.size;
}
