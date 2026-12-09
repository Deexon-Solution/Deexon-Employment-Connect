"use client";

import { Stepper } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/types";

const stages: { label: string; statuses: readonly ApplicationStatus[] }[] = [
  { label: "SUBMITTED", statuses: ["SUBMITTED"] },
  { label: "UNDER REVIEW", statuses: ["UNDER_REVIEW"] },
  { label: "SHORTLISTED", statuses: ["SHORTLISTED"] },
  { label: "INTERVIEW", statuses: ["INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED"] },
  { label: "OFFER", statuses: ["OFFER"] },
  { label: "PLACEMENT", statuses: ["PLACEMENT"] },
] as const;

const terminalLabels = {
  REJECTED: "NOT SELECTED",
  WITHDRAWN: "WITHDRAWN",
  OFFER_DECLINED: "OFFER DECLINED",
} as const;

export function ApplicationSteps({ application }: { application: Application }) {
  const terminal = application.status in terminalLabels;
  const currentStage = stages.findIndex((stage) =>
    stage.statuses.includes(application.status as (typeof stage.statuses)[number]),
  );
  const reachedStage = application.statusHistory.reduce(
    (highest, event) => {
      const index = stages.findIndex((stage) =>
        stage.statuses.includes(event.status as (typeof stage.statuses)[number]),
      );
      return Math.max(highest, index);
    },
    Math.max(currentStage, 0),
  );
  const visibleStages = terminal ? stages.slice(0, reachedStage + 1) : stages;
  const steps: { label: string; date?: string }[] = visibleStages.map((stage) => {
    const event = application.statusHistory.reduce<
      (typeof application.statusHistory)[number] | undefined
    >(
      (latest, item) =>
        stage.statuses.includes(item.status as (typeof stage.statuses)[number]) ? item : latest,
      undefined,
    );
    return { label: stage.label, date: event ? formatDate(event.date) : undefined };
  });

  if (terminal) {
    steps.push({ label: terminalLabels[application.status as keyof typeof terminalLabels] });
  }

  return (
    <div className="border-t border-border pt-4">
      <h2 className="mb-4 font-body label-caps text-[11px] font-bold tracking-[.14em]">
        APPLICATION PROGRESS
      </h2>
      <Stepper
        steps={steps}
        current={terminal ? Math.max(visibleStages.length, 1) : reachedStage + 1}
      />
    </div>
  );
}
