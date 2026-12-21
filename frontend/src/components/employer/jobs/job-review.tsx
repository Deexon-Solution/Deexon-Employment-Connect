"use client";

import type { ReactNode } from "react";

import { Button, Note } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { accommodationRows } from "@/lib/vacancy-labels";

import { joinJobLocation } from "./job-form-location";
import { projectJobAccommodation } from "./job-preview-values";
import type { JobFormValues } from "./job-form-values";

type ReviewSectionProps = {
  /** Names the group of answers shown in this section. */
  title: string;
  /** Returns the employer to the step that collected these answers. */
  onEdit: () => void;
  /** Renders the answers for one form step. */
  children: ReactNode;
};

/** Groups answers under a step heading with an edit action. */
function ReviewSection({ title, onEdit, children }: ReviewSectionProps) {
  return (
    <section aria-label={title} className="grid gap-1">
      <div className="flex items-center justify-between gap-3 border-b-2 border-border pb-2">
        <h3 className="label-caps text-[11px] font-bold">{title}</h3>
        <Button
          type="button"
          variant="ghost"
          aria-label={`Edit ${title}`}
          className="min-h-11 px-2"
          onClick={onEdit}
        >
          EDIT
        </Button>
      </div>
      <dl>{children}</dl>
    </section>
  );
}

type DetailRowProps = {
  /** Labels the answer in the review list. */
  label: string;
  /** Shows the collected answer or a not answered placeholder. */
  value: string;
};

const ROW_CLASS_NAME =
  "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 " +
  "border-b border-border py-3 text-sm";

/** Shows one label and answer pair in a review group. */
function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className={ROW_CLASS_NAME}>
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

/** Shows a placeholder when a review answer was left blank. */
function showValue(value: string) {
  return value.trim() ? value : "Not answered yet";
}

type JobReviewProps = {
  /** Supplies every collected answer for the review step. */
  values: JobFormValues;
  /** Returns the employer to the step that collected an answer group. */
  onEditStep: (stepIndex: number) => void;
};

/** Summarizes every answer by step before the employer submits. */
export function JobReview({ values, onEditStep }: JobReviewProps) {
  const accommodation = projectJobAccommodation(values.accommodation);
  return (
    <div className="grid gap-8">
      <ReviewSection title="Role" onEdit={() => onEditStep(0)}>
        <DetailRow label="Job title" value={showValue(values.title)} />
        <DetailRow label="Category" value={showValue(values.category)} />
        <DetailRow label="Job type" value={values.jobType} />
        <DetailRow label="Location" value={showValue(joinJobLocation(values.city, values.area))} />
        <DetailRow
          label="Closing date"
          value={values.closingDate ? formatDate(values.closingDate) : "Not answered yet"}
        />
        <DetailRow label="Description" value={showValue(values.description)} />
      </ReviewSection>
      <ReviewSection title="Requirements and pay" onEdit={() => onEditStep(1)}>
        <DetailRow
          label="Requirements"
          value={values.requirements.length ? values.requirements.join("; ") : "Not answered yet"}
        />
        <DetailRow
          label="Skills"
          value={values.skills.length ? values.skills.join(", ") : "Not answered yet"}
        />
        <DetailRow label="Salary terms" value={showValue(values.salaryTerms)} />
      </ReviewSection>
      <ReviewSection title="Accommodation" onEdit={() => onEditStep(2)}>
        {accommodation.provided ? (
          accommodationRows(accommodation).map((row) => (
            <DetailRow key={row.label} label={row.label} value={row.value} />
          ))
        ) : (
          <DetailRow label="Accommodation" value="No accommodation included" />
        )}
      </ReviewSection>
      <Note>DX Connect never charges job seekers. Jobs that ask for fees are removed.</Note>
    </div>
  );
}
