import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Lagos is UTC+1 all year (no daylight saving). */
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

type AttentionItem = { kind: string; label: string; href: string };

/** Returns the UTC instants where today and this Monday–Sunday week start and end in Lagos. */
export function lagosWindows(now: Date = new Date()) {
  const lagosNow = new Date(now.getTime() + LAGOS_OFFSET_MS);
  const dayStart = Date.UTC(
    lagosNow.getUTCFullYear(),
    lagosNow.getUTCMonth(),
    lagosNow.getUTCDate(),
  );
  const daysSinceMonday = (lagosNow.getUTCDay() + 6) % 7;
  const weekStart = dayStart - daysSinceMonday * DAY_MS;
  const toUtc = (lagosMs: number) => new Date(lagosMs - LAGOS_OFFSET_MS);
  return {
    today: { gte: toUtc(dayStart), lt: toUtc(dayStart + DAY_MS) },
    week: { gte: toUtc(weekStart), lt: toUtc(weekStart + 7 * DAY_MS) },
  };
}

/** Writes "1 offer" or "3 offers". */
function quantity(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/** Counts every dashboard number over the employer's full data, not a paged subset. */
async function countAll(employerId: string, windows: ReturnType<typeof lagosWindows>) {
  const onMyJobs = { job: { employerId } };
  const scheduled = { application: onMyJobs, status: "SCHEDULED" as const };
  const [
    liveJobs,
    inReview,
    newApplicants,
    interviewsThisWeek,
    interviewsToday,
    offersWaiting,
    placementsToConfirm,
  ] = await Promise.all([
    prisma.job.count({ where: { employerId, status: "LIVE", closingDate: { gte: new Date() } } }),
    prisma.job.count({ where: { employerId, status: "IN_REVIEW" } }),
    prisma.application.count({ where: { ...onMyJobs, status: "SUBMITTED" } }),
    prisma.interview.count({ where: { ...scheduled, scheduledAt: windows.week } }),
    prisma.interview.count({ where: { ...scheduled, scheduledAt: windows.today } }),
    prisma.application.count({ where: { ...onMyJobs, status: "OFFER" } }),
    prisma.placement.count({
      where: { employerConfirmedAt: null, offer: { application: onMyJobs } },
    }),
  ]);
  return {
    counts: {
      liveJobs,
      inReview,
      newApplicants,
      interviewsThisWeek,
      offersWaiting,
      placementsToConfirm,
    },
    interviewsToday,
  };
}

/** Lists the things that need the employer's attention, with a link to each. */
function attentionItems(
  counts: Awaited<ReturnType<typeof countAll>>["counts"],
  interviewsToday: number,
  changesRequested: { id: string; title: string }[],
): AttentionItem[] {
  const items: AttentionItem[] = [];
  if (counts.newApplicants) {
    items.push({
      kind: "new_applicants",
      label: quantity(counts.newApplicants, "new applicant"),
      href: "/employer/applicants?stage=NEW",
    });
  }
  if (interviewsToday) {
    items.push({
      kind: "interviews_today",
      label: `${quantity(interviewsToday, "interview")} today`,
      href: "/employer/interviews",
    });
  }
  if (counts.offersWaiting) {
    items.push({
      kind: "offers_waiting",
      label: `${quantity(counts.offersWaiting, "offer")} waiting for a response`,
      href: "/employer/offers",
    });
  }
  if (counts.placementsToConfirm) {
    items.push({
      kind: "placements_to_confirm",
      label: `${quantity(counts.placementsToConfirm, "placement")} to confirm`,
      href: "/employer/placements",
    });
  }
  for (const job of changesRequested) {
    items.push({
      kind: "changes_requested",
      label: `${job.title} needs changes before it can go live`,
      href: `/employer/jobs/${encodeURIComponent(job.id)}`,
    });
  }
  return items;
}

/** Builds the employer dashboard: six counts and the attention list. */
export async function getEmployerDashboard(userId: string, now: Date = new Date()) {
  const employer = await requireEmployerForUser(userId);
  const { counts, interviewsToday } = await countAll(employer.id, lagosWindows(now));
  const changesRequested = await prisma.job.findMany({
    where: { employerId: employer.id, status: "CHANGES_REQUESTED" },
    select: { id: true, title: true },
    orderBy: { updatedAt: "desc" },
  });
  return { counts, attention: attentionItems(counts, interviewsToday, changesRequested) };
}
