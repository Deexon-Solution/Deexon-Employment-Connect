"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  addEmployerDocument,
  removeEmployerDocument,
  submitVerification,
  updateEmployerProfile,
} from "@/services/employer/profile";
import { employerKeys } from "@/services/employer/query-keys";
import type { BusinessSetupInput, EmployerDocumentInput, EmployerProfile } from "@/types";

import { clearSetupDraft, type SetupDraft } from "./setup-draft";

type Submission = {
  /** Fully validated business and contact fields. */
  details: BusinessSetupInput;
  /** File metadata to add and IDs to remove. */
  documents: SetupDraft["documents"];
  /** Removes an acknowledged upload from the pending selections. */
  onDocumentAdded: (kind: EmployerDocumentInput["kind"]) => void;
};

/** Persists the profile before attaching documents and records each completed write for retry. */
async function submitBusiness(
  { details, documents, onDocumentAdded }: Submission,
  onProfileChange: (profile: EmployerProfile) => void,
) {
  let profile = await updateEmployerProfile(details);
  onProfileChange(profile);

  for (const file of documents.selected) {
    if (hasMatchingDocument(profile, file, documents.removedIds)) {
      onDocumentAdded(file.kind);
      continue;
    }
    const document = await addEmployerDocument(file);
    profile = { ...profile, documents: [...profile.documents, document] };
    onDocumentAdded(file.kind);
    onProfileChange(profile);
  }

  for (const id of documents.removedIds) {
    if (profile.documents.some((document) => document.id === id)) {
      profile = await removeEmployerDocument(id);
      onProfileChange(profile);
    }
  }

  return submitVerification();
}

/** Avoids adding the same metadata twice when resuming a partially completed submission. */
function hasMatchingDocument(
  profile: EmployerProfile,
  file: EmployerDocumentInput,
  removedIds: string[],
) {
  return profile.documents.some(
    (document) =>
      document.kind === file.kind &&
      document.name === file.name &&
      document.size === file.size &&
      document.status !== "REJECTED" &&
      !removedIds.includes(document.id),
  );
}

/** Submits verification through the selected service and refreshes the account-scoped cache. */
export function useVerificationSubmission(userId: string) {
  const queryClient = useQueryClient();
  const keys = employerKeys.forUser(userId);
  const [submissionError, setSubmissionError] = useState("");

  /** Keeps the form mounted with its progress if any part of submission fails. */
  async function handleSubmitVerification(submission: Submission) {
    setSubmissionError("");
    try {
      await queryClient.cancelQueries({ queryKey: keys.me });
      const profile = await submitBusiness(submission, (updated) => {
        queryClient.setQueryData(keys.me, updated);
      });
      clearSetupDraft(userId);
      queryClient.setQueryData(keys.me, profile);
      void queryClient.invalidateQueries({ queryKey: keys.dashboard });
    } catch (error) {
      const fallback = "We couldn't submit your business. Please try again.";
      setSubmissionError(error instanceof Error && error.message ? error.message : fallback);
    }
  }

  return { submissionError, handleSubmitVerification };
}
