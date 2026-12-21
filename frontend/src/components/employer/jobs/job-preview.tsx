"use client";

import { VacancyCard } from "@/components/vacancies";
import { getEmployer } from "@/services/seeker";

import { buildPreviewVacancy } from "./job-preview-values";
import type { JobFormValues } from "./job-form-values";

type JobPreviewProps = {
  /** Supplies the live form values behind the preview card. */
  values: JobFormValues;
  /** Identifies the employer whose name the card displays. */
  employerId: string;
  /** Keeps preview activation on the form itself. */
  href: string;
  /** Reuses the saved job identity for an edit preview. */
  vacancyId?: string;
};

/** Tells whether the seeker employer lookup can resolve this employer. */
function employerIsListed(employerId: string) {
  if (!employerId) {
    return false;
  }
  try {
    getEmployer(employerId);
    return true;
  } catch {
    return false;
  }
}

/** Shows the real seeker job card fed by the current form values. */
export function JobPreview({ values, employerId, href, vacancyId }: JobPreviewProps) {
  return (
    <div className="grid gap-3">
      <p className="label-caps text-[11px] font-bold">How seekers see your job</p>
      {employerIsListed(employerId) ? (
        <VacancyCard vacancy={buildPreviewVacancy(values, employerId, vacancyId)} href={href} />
      ) : (
        <div className="rounded-[20px] border border-border/70 bg-surface-sunken p-4 text-sm text-secondary">
          The live preview appears once your business profile is available.
        </div>
      )}
    </div>
  );
}
