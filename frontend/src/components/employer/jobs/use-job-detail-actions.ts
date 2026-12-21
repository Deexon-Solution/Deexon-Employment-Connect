"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { USE_MOCKS } from "@/services/config";
import {
  duplicateVacancy,
  simulateAdminDecision,
  submitVacancy,
} from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import type { EmployerVacancy } from "@/types";

import { canEditVacancy } from "./job-tabs";

export type ActionsToast = {
  /** Shows the latest action outcome. */
  message: string;
  /** Uses the error tone for a failed service call. */
  tone: "status" | "error";
};

type UseJobDetailActionsOptions = {
  /** Supplies the job status that decides which actions appear. */
  vacancy: EmployerVacancy;
  /** Scopes cache updates to the signed-in employer account. */
  userId: string;
};

/** Reads a readable message from an unknown service failure. */
function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

/** Runs edit, duplicate, close, submit, and demo moderation actions for one job. */
export function useJobDetailActions({ vacancy, userId }: UseJobDetailActionsOptions) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [vacancyToClose, setVacancyToClose] = useState<EmployerVacancy | null>(null);
  const [toast, setToast] = useState<ActionsToast | null>(null);
  const keys = employerKeys.forUser(userId);
  const isEditable = canEditVacancy(vacancy);
  const canSimulate = process.env.NODE_ENV === "development" && USE_MOCKS;

  /** Refreshes the job detail and every owned jobs list. */
  async function invalidateVacancyQueries() {
    await queryClient.invalidateQueries({ queryKey: keys.vacancy(vacancy.id) });
    await queryClient.invalidateQueries({ queryKey: keys.vacancyLists });
  }

  const duplicateMutation = useMutation({
    mutationFn: () => duplicateVacancy(vacancy.id),
    onSuccess: async (copy) => {
      await invalidateVacancyQueries();
      router.push(`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(copy.id)}`);
    },
    onError: (error) => {
      setToast({
        message: getErrorMessage(error, "Could not duplicate this job."),
        tone: "error",
      });
    },
  });

  const submitMutation = useMutation({
    mutationFn: () => submitVacancy(vacancy.id),
    onSuccess: async () => {
      await invalidateVacancyQueries();
      setToast({
        message: "Submitted for review. We'll tell you when it's live.",
        tone: "status",
      });
    },
    onError: (error) => {
      setToast({
        message: getErrorMessage(error, "Could not submit this job."),
        tone: "error",
      });
    },
  });

  const approveMutation = useMutation({
    mutationFn: () => simulateAdminDecision(vacancy.id, "approve"),
    onSuccess: async () => {
      await invalidateVacancyQueries();
      setToast({
        message: "Demo approval applied. This job is now live.",
        tone: "status",
      });
    },
    onError: (error) => {
      setToast({
        message: getErrorMessage(error, "Could not apply the demo approval."),
        tone: "error",
      });
    },
  });

  const changesMutation = useMutation({
    mutationFn: () => simulateAdminDecision(vacancy.id, "request_changes"),
    onSuccess: async () => {
      await invalidateVacancyQueries();
      setToast({
        message: "Demo changes requested applied.",
        tone: "status",
      });
    },
    onError: (error) => {
      setToast({
        message: getErrorMessage(error, "Could not apply the demo request."),
        tone: "error",
      });
    },
  });

  /** Reports a close and refreshes the job after the dialog succeeds. */
  function handleClosed() {
    void invalidateVacancyQueries();
    setToast({
      message: "Job closed. It no longer appears in search.",
      tone: "status",
    });
  }

  return {
    canSimulate,
    isEditable,
    vacancyToClose,
    toast,
    isDuplicating: duplicateMutation.isPending,
    isSubmitting: submitMutation.isPending,
    isApproving: approveMutation.isPending,
    isRequestingChanges: changesMutation.isPending,
    onDuplicate: () => duplicateMutation.mutate(),
    onSubmit: () => submitMutation.mutate(),
    onApprove: () => approveMutation.mutate(),
    onRequestChanges: () => changesMutation.mutate(),
    onCloseRequest: () => setVacancyToClose(vacancy),
    onCloseDialog: () => setVacancyToClose(null),
    onClosed: handleClosed,
    onDismissToast: () => setToast(null),
  };
}
