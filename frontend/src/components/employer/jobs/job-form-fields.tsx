"use client";

import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { usePathname, useRouter } from "next/navigation";

import { FormProvider, useForm, useFormState, useWatch } from "react-hook-form";
import type { FieldPath } from "react-hook-form";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { Toast } from "@/components/ui";
import { createVacancy, submitVacancy, updateVacancy } from "@/services/employer/vacancies";

import { AccommodationFields } from "./accommodation-fields";
import { JobFormActions } from "./job-form-actions";
import {
  findFirstErrorStep,
  JOB_FORM_STEPS,
  toVacancyDraftInput,
  validateJobStep,
} from "./job-form-values";
import type { JobFormValues } from "./job-form-values";
import { JobPreview } from "./job-preview";
import { JobReview } from "./job-review";
import { JobStepper } from "./job-stepper";
import { LeaveJobDialog } from "./leave-job-dialog";
import { RequirementFields } from "./requirement-fields";
import { RoleFields } from "./role-fields";
import { JobSkillsField } from "./job-skills-field";
import { useUnsavedChangesGuard } from "./use-unsaved-changes-guard";

const FORM_GRID_CLASS_NAME =
  "grid items-start gap-10 " + "min-[1100px]:grid-cols-[minmax(0,640px)_minmax(0,1fr)]";

const PREVIEW_SUMMARY_CLASS_NAME =
  "flex min-h-11 cursor-pointer items-center px-4 text-[11px] " +
  "font-bold uppercase tracking-[.14em]";

type FormToast = {
  /** Shows the latest save or submit outcome. */
  message: string;
  /** Uses the error tone for a failed service call. */
  tone: "status" | "error";
};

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

/** Reads a readable message from an unknown service failure. */
function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

/** Runs the four-step job form with drafts and guarded navigation. */
export function JobFormFields({
  initialValues,
  vacancyId,
  employerId,
  isVerified,
}: JobFormFieldsProps) {
  const router = useRouter();
  const pathname = usePathname() ?? EMPLOYER_ROUTES.newJob;
  const form = useForm<JobFormValues>({
    defaultValues: initialValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: false,
  });
  const watchedValues = useWatch({ control: form.control }) ?? initialValues;
  const values: JobFormValues = {
    title: watchedValues.title ?? initialValues.title,
    category: watchedValues.category ?? initialValues.category,
    city: watchedValues.city ?? initialValues.city,
    area: watchedValues.area ?? initialValues.area,
    jobType: watchedValues.jobType ?? initialValues.jobType,
    closingDate: watchedValues.closingDate ?? initialValues.closingDate,
    description: watchedValues.description ?? initialValues.description,
    requirements: watchedValues.requirements ?? initialValues.requirements,
    skills: watchedValues.skills ?? initialValues.skills,
    salaryTerms: watchedValues.salaryTerms ?? initialValues.salaryTerms,
    accommodation: { ...initialValues.accommodation, ...watchedValues.accommodation },
  };
  const { isDirty } = useFormState({ control: form.control });
  const [stepIndex, setStepIndex] = useState(0);
  const [currentVacancyId, setCurrentVacancyId] = useState(vacancyId);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formToast, setFormToast] = useState<FormToast | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const didMountRef = useRef(false);
  const fallbackHref = vacancyId
    ? `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancyId)}`
    : EMPLOYER_ROUTES.jobs;
  const guard = useUnsavedChangesGuard({ isDirty, fallbackHref });

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  /** Applies schema errors to fields and reports whether any exist. */
  function applyValidationErrors(stepErrors: Record<string, string>) {
    form.clearErrors();
    const paths = Object.keys(stepErrors);
    for (const path of paths) {
      form.setError(path as FieldPath<JobFormValues>, {
        type: "manual",
        message: stepErrors[path],
      });
    }
    if (paths.length > 0) {
      try {
        form.setFocus(paths[0] as FieldPath<JobFormValues>);
      } catch {
        return true;
      }
    }
    return paths.length > 0;
  }

  /** Saves current values as a draft, creating the job when needed. */
  async function persistDraft() {
    const input = toVacancyDraftInput(form.getValues());
    if (currentVacancyId) {
      return updateVacancy(currentVacancyId, input);
    }
    return createVacancy(input);
  }

  /** Saves an incomplete draft without leaving the current step. */
  async function handleSaveDraft() {
    setIsSaving(true);
    try {
      const saved = await persistDraft();
      setCurrentVacancyId(saved.id);
      form.reset(form.getValues());
      setFormToast({ message: "Draft saved.", tone: "status" });
    } catch (error) {
      setFormToast({
        message: getErrorMessage(error, "Could not save this draft."),
        tone: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  /** Validates the active step and advances when its answers pass. */
  function handleNext() {
    if (applyValidationErrors(validateJobStep(stepIndex, form.getValues()))) {
      return;
    }
    setStepIndex(stepIndex + 1);
  }

  /** Moves back a step, or asks before leaving from the first step. */
  function handleBack() {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      return;
    }
    if (guard.requestLeave(EMPLOYER_ROUTES.jobs)) {
      router.push(EMPLOYER_ROUTES.jobs);
    }
  }

  /** Returns to a step listed in the review summary. */
  function handleEditStep(targetStep: number) {
    setStepIndex(targetStep);
  }

  /** Saves then submits the job for admin review when complete. */
  async function handleSubmitJob() {
    const stepErrors = validateJobStep(3, form.getValues());
    if (applyValidationErrors(stepErrors)) {
      setStepIndex(findFirstErrorStep(stepErrors));
      return;
    }
    setIsSubmitting(true);
    try {
      const saved = await persistDraft();
      setCurrentVacancyId(saved.id);
      const submitted = await submitVacancy(saved.id);
      form.reset(form.getValues());
      guard.allowLeave();
      router.push(`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(submitted.id)}?submitted=1`);
    } catch (error) {
      setFormToast({
        message: getErrorMessage(error, "Could not submit this job."),
        tone: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  /** Prevents Enter in a text field from submitting the whole form. */
  function handleFormSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  /** Leaves the form after the employer confirms discarding changes. */
  function handleConfirmLeave() {
    const href = guard.confirmLeave();
    if (href) {
      router.push(href);
    }
  }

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
                {stepIndex === 3 && <JobReview values={values} onEditStep={handleEditStep} />}
              </fieldset>
            </form>
          </FormProvider>
          <JobFormActions
            stepIndex={stepIndex}
            isSaving={isSaving}
            isSubmitting={isSubmitting}
            isVerified={isVerified}
            onSaveDraft={() => void handleSaveDraft()}
            onBack={handleBack}
            onNext={handleNext}
            onSubmit={() => void handleSubmitJob()}
          />
          <details className="border border-ink bg-white min-[1100px]:hidden">
            <summary className={PREVIEW_SUMMARY_CLASS_NAME}>Preview</summary>
            <div className="p-4 pt-1">
              <JobPreview
                values={values}
                employerId={employerId}
                vacancyId={currentVacancyId}
                href={pathname}
              />
            </div>
          </details>
        </div>
        <aside className="sticky top-24 hidden min-[1100px]:block">
          <JobPreview
            values={values}
            employerId={employerId}
            vacancyId={currentVacancyId}
            href={pathname}
          />
        </aside>
      </div>
      <LeaveJobDialog
        open={guard.pendingHref !== null}
        onKeepEditing={guard.cancelLeave}
        onLeave={handleConfirmLeave}
      />
      <Toast
        message={formToast?.message}
        tone={formToast?.tone ?? "status"}
        onDismiss={() => setFormToast(null)}
      />
    </div>
  );
}
