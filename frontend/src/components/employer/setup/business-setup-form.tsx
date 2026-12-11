"use client";

import { useState, type SubmitEvent } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import { Toast } from "@/components/ui";
import { businessSetupSchema } from "@/schemas/employer";
import type { BusinessSetupInput, EmployerProfile, User } from "@/types";

import { SetupActions } from "./setup-actions";
import { getSetupDefaults, readSetupDraft, storeSetupDraft } from "./setup-draft";
import { SetupErrors } from "./setup-errors";
import { SetupFields } from "./setup-fields";
import { SetupHeading } from "./setup-heading";
import { getSetupErrors, SETUP_STEP_TITLES } from "./setup-steps";
import { useSetupDocuments } from "./use-setup-documents";
import { useSetupProgress } from "./use-setup-progress";
import { useVerificationSubmission } from "./use-verification-submission";

const STEP_TITLE_ID = "setup-step-title";
const FORM_CLASSES =
  "grid gap-7 [&_input]:text-[15px]! [&_select]:text-[15px]! [&_textarea]:text-[15px]!";

type BusinessSetupFormProps = {
  /** Identifies the draft owner and supplies sign-up defaults. */
  user: User;
  /** Prefills details and documents when setup has already been opened or reviewed. */
  profile: EmployerProfile | null;
};

/** Keeps one form instance across the steps and saves incomplete drafts without submitting. */
export function BusinessSetupForm({ user, profile }: BusinessSetupFormProps) {
  const [savedDraft] = useState(() => readSetupDraft(user.id));
  const form = useForm<BusinessSetupInput>({
    resolver: zodResolver(businessSetupSchema),
    defaultValues: getSetupDefaults(user, profile, savedDraft),
    mode: "onTouched",
    shouldFocusError: false,
  });
  const progress = useSetupProgress(form, savedDraft?.step ?? "business");
  const { step, stepIndex, attempt, headingRef, handleBack, handleNext } = progress;
  const documents = useSetupDocuments(profile?.documents ?? [], savedDraft?.documents);
  const { submissionError, handleSubmitVerification } = useVerificationSubmission(user.id);
  const [didSaveDraft, setDidSaveDraft] = useState<boolean | null>(null);
  const { errors, isSubmitting } = form.formState;
  const isDocumentMissing = attempt > 0 && !documents.hasUsableDocument;

  /** Allows saving at any step, including before the required fields are filled. */
  function handleSaveDraft() {
    setDidSaveDraft(
      storeSetupDraft(user.id, {
        step,
        fields: form.getValues(),
        documents: documents.draft,
      }),
    );
  }

  /** Routes Enter and the primary button through the active step's validation. */
  function handleSubmitStep(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    if (step !== "documents") {
      void handleNext();
      return;
    }
    if (!documents.hasUsableDocument) {
      progress.handleInvalidStep("documents");
      return;
    }
    void form.handleSubmit(
      (details) =>
        handleSubmitVerification({
          details,
          documents: documents.draft,
          onDocumentAdded: documents.handleRemoveSelection,
        }),
      progress.handleInvalidForm,
    )();
  }

  return (
    <div className="grid max-w-[760px] gap-7">
      <SetupHeading profile={profile} stepNumber={stepIndex + 1} />
      <FormProvider {...form}>
        <form noValidate onSubmit={handleSubmitStep} className={FORM_CLASSES}>
          <h2 id={STEP_TITLE_ID} ref={headingRef} tabIndex={-1} className="sr-only">
            {SETUP_STEP_TITLES[step]}
          </h2>
          <SetupErrors attempt={attempt} errors={getSetupErrors(step, errors, isDocumentMissing)} />
          <fieldset disabled={isSubmitting} aria-labelledby={STEP_TITLE_ID} className="min-w-0">
            <SetupFields step={step} documents={documents} isDocumentMissing={isDocumentMissing} />
          </fieldset>
          {submissionError && (
            <p role="alert" className="text-sm text-danger">
              {submissionError}
            </p>
          )}
          <SetupActions
            step={step}
            isSubmitting={isSubmitting}
            onBack={handleBack}
            onSave={handleSaveDraft}
          />
        </form>
      </FormProvider>
      <Toast
        message={formatDraftMessage(didSaveDraft)}
        tone={didSaveDraft === false ? "error" : "status"}
        onDismiss={() => setDidSaveDraft(null)}
      />
    </div>
  );
}

/** Explains whether an unfinished setup can be resumed in this tab. */
function formatDraftMessage(didSaveDraft: boolean | null) {
  if (didSaveDraft === null) {
    return undefined;
  }
  return didSaveDraft
    ? "Draft saved. You can leave and return to setup in this tab."
    : "This browser couldn't save your draft. Keep setup open to continue.";
}
