"use client";

import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/types";

/** Mirrors the seeker progress stages with shorter labels for the narrow panel. */
const PANEL_STAGES: ReadonlyArray<{
  label: string;
  statuses: readonly ApplicationStatus[];
}> = [
  { label: "APPLIED", statuses: ["SUBMITTED"] },
  { label: "REVIEW", statuses: ["UNDER_REVIEW"] },
  { label: "SHORTLIST", statuses: ["SHORTLISTED"] },
  { label: "INTERVIEW", statuses: ["INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED"] },
  { label: "OFFER", statuses: ["OFFER"] },
  { label: "PLACEMENT", statuses: ["PLACEMENT"] },
];

const TERMINAL_STATUSES = new Set<ApplicationStatus>(["REJECTED", "WITHDRAWN", "OFFER_DECLINED"]);

/** Maps each open application status to its panel stage index. */
const stageIndexByStatus = new Map<ApplicationStatus, number>(
  PANEL_STAGES.flatMap((stage, index) => stage.statuses.map((status) => [status, index] as const)),
);

/** Finds the furthest open stage the application reached, so a rejection keeps history. */
function getReachedStage(application: Application) {
  let reached = 0;
  const statuses = [application.status, ...application.statusHistory.map((event) => event.status)];
  for (const status of statuses) {
    if (TERMINAL_STATUSES.has(status)) {
      continue;
    }
    reached = Math.max(reached, stageIndexByStatus.get(status) ?? 0);
  }
  return reached;
}

/** Collects the latest history date for every stage so each bar carries its own date. */
function getDateByStage(application: Application) {
  const dateByStage = new Map<number, string>();
  for (const event of application.statusHistory) {
    const index = stageIndexByStatus.get(event.status);
    if (index === undefined) {
      continue;
    }
    const previous = dateByStage.get(index);
    if (!previous || Date.parse(event.date) > Date.parse(previous)) {
      dateByStage.set(index, event.date);
    }
  }
  return dateByStage;
}

type ApplicantPanelProgressProps = {
  /** Supplies the status and history shown in the compact progress strip. */
  application: Application;
};

/** Renders a six-label progress strip sized for the narrow applicant panel. */
export function ApplicantPanelProgress({ application }: ApplicantPanelProgressProps) {
  const reached = getReachedStage(application);
  const dateByStage = getDateByStage(application);

  return (
    <section className="border-t border-border pt-4">
      <h2 className="mb-3.5 font-body text-[11px] font-bold tracking-[.14em]">
        APPLICATION PROGRESS
      </h2>
      <ol className="grid grid-cols-3 gap-x-1.5 gap-y-4 sm:grid-cols-6">
        {PANEL_STAGES.map((stage, index) => {
          const isCurrent = index === reached;
          const isDone = index < reached;
          const date = dateByStage.get(index);

          return (
            <li key={stage.label} className="grid content-start gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "h-1 w-full",
                  isDone && "bg-ink",
                  isCurrent && "bg-accent",
                  !isDone && !isCurrent && "bg-border",
                )}
              />
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "text-[10px] font-bold tracking-[.1em]",
                  isDone || isCurrent ? "text-ink" : "text-muted",
                )}
              >
                {stage.label}
              </span>
              {date && <span className="text-[11px] text-muted">{formatDate(date)}</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
