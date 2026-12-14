"use client";

import type { SubmitEvent } from "react";

import { FormProvider } from "react-hook-form";

import { Toast } from "@/components/ui";

import { AccommodationFields } from "./accommodation-fields";
import { JobFormActions } from "./job-form-actions";
import { JOB_FORM_STEPS } from "./job-form-values";
import type { JobFormValues } from "./job-form-values";
import { JobPreview } from "./job-preview";
import { JobReview } from "./job-review";
import { JobStepper } from "./job-stepper";
import { LeaveJobDialog } from "./leave-job-dialog";
import { RequirementFields } from "./requirement-fields";
import { RoleFields } from "./role-fields";
import { JobSkillsField } from "./job-skills-field";
import { useJobForm } from "./use-job-form";

const FORM_GRID_CLASS_NAME =
  "grid items-start gap-10 " + "min-[1100px]:grid-cols-[minmax(0,640px)_minmax(0,1fr)]";

const PREVIEW_SUMMARY_CLASS_NAME =
  "flex min-h-11 cursor-pointer items-center px-4 text-[11px] " +
  "font-bold uppercase tracking-[.14em]";

type JobFormFieldsProps = {
  /** Prefills values from a saved draft or an empty new job. */
  initialValues: JobFormValues;
  /** Updates this job instead of creating one when present. */
  vacancyId?: string;
  /** Identifies the employer shown on the preview card. */
  employerId: string;
  /** Enables submit only for a verified business. */
  isVerified: boolean;
};

/** Prevents Enter in a text field from submitting the whole form. */
function handleFormSubmit(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault();
}

/** Renders the four-step job form around the state in useJobForm. */
export function JobFormFields({
  initialValues,
  vacancyId,
  employerId,
  isVerified,
}: JobFormFieldsProps) {
  const {
    form,
    values,
    previewHref,
    previewVacancyId,
    stepIndex,
    isSaving,
    isSubmitting,
    toast,
    headingRef,
    pendingHref,
    onSaveDraft,
    onBack,
    onNext,
    onSubmit,
    onEditStep,
    onConfirmLeave,
    onCancelLeave,
    onDismissToast,
  } = useJobForm({ initialValues, vacancyId });
  const stepTitle = JOB_FORM_STEPS[stepIndex].label;

  return (
    <div className="grid gap-8">
      <JobStepper currentStep={stepIndex + 1} />
      <div className={FORM_GRID_CLASS_NAME}>
        <div className="grid w-full max-w-[640px] min-w-0 gap-7">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-[34px] uppercase leading-none"
          >
            {stepTitle}
          </h2>
          <FormProvider {...form}>
            <form noValidate onSubmit={handleFormSubmit}>
              <fieldset disabled={isSaving || isSubmitting} className="grid min-w-0 gap-7">
                {stepIndex === 0 && <RoleFields />}
                {stepIndex === 1 && (
                  <>
                    <RequirementFields />
                    <JobSkillsField />
                  </>
                )}
                {stepIndex === 2 && <AccommodationFields />}
                {stepIndex === 3 && <JobReview values={values} onEditStep={onEditStep} />}
              </fieldset>
            </form>
          </FormProvider>
          <JobFormActions
            stepIndex={stepIndex}
            isSaving={isSaving}
            isSubmitting={isSubmitting}
            isVerified={isVerified}
            onSaveDraft={onSaveDraft}
            onBack={onBack}
            onNext={onNext}
            onSubmit={onSubmit}
          />
          <details className="border border-ink bg-white min-[1100px]:hidden">
            <summary className={PREVIEW_SUMMARY_CLASS_NAME}>Preview</summary>
            <div className="p-4 pt-1">
              <JobPreview
                values={values}
                employerId={employerId}
                vacancyId={previewVacancyId}
                href={previewHref}
              />
            </div>
          </details>
        </div>
        <aside className="sticky top-24 hidden min-[1100px]:block">
          <JobPreview
            values={values}
            employerId={employerId}
            vacancyId={previewVacancyId}
            href={previewHref}
          />
        </aside>
      </div>
      <LeaveJobDialog
        open={pendingHref !== null}
        onKeepEditing={onCancelLeave}
        onLeave={onConfirmLeave}
      />
      <Toast message={toast?.message} tone={toast?.tone ?? "status"} onDismiss={onDismissToast} />
    </div>
  );
}
