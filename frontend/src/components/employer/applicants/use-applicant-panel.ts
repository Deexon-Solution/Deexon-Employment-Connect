"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/services/auth";
import { getApplicant } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";
import type { ApplicationStatus } from "@/types";

import { getApplicantActionPlan, type ApplicantActionKind } from "./applicant-actions";
import { getActionErrorMessage } from "./applicant-errors";
import { useApplicantRefresh } from "./use-applicant-refresh";
import { useMoveApplicant } from "./use-move-applicant";

/** Names the confirmations and forms the panel can open above itself. */
export type PanelDialog = "reject" | "interview" | "complete" | "offer";

/** Describes the latest panel outcome shown in a toast. */
export type PanelToast = { message: string; tone: "status" | "error" };

const dialogByAction: Partial<Record<ApplicantActionKind, PanelDialog>> = {
  schedule: "interview",
  reschedule: "interview",
  complete: "complete",
  offer: "offer",
};

/** Loads one applicant and runs the panel's direct moves and dialog feedback. */
export function useApplicantPanel(applicationId: string) {
  const { user } = useAuth();
  const keys = user ? employerKeys.forUser(user.id) : null;
  const query = useQuery({
    queryKey: keys
      ? keys.applicant(applicationId)
      : ["employer", "signed-out", "applicant", applicationId],
    queryFn: () => getApplicant(applicationId),
    enabled: Boolean(user),
  });
  const refresh = useApplicantRefresh(applicationId, user?.id);
  const moveMutation = useMoveApplicant(applicationId);
  const [dialog, setDialog] = useState<PanelDialog | null>(null);
  const [toast, setToast] = useState<PanelToast | null>(null);
  const plan = query.data ? getApplicantActionPlan(query.data.application.status) : null;

  /** Moves the application and refreshes every view that shows it. */
  function handleMove(to: ApplicationStatus, message: string) {
    moveMutation.mutate(
      { to },
      {
        onSuccess: async () => {
          await refresh();
          setToast({ message, tone: "status" });
        },
        onError: (error) =>
          setToast({
            message: getActionErrorMessage(error, "Could not update this applicant."),
            tone: "error",
          }),
      },
    );
  }

  /** Runs the direct moves and opens the matching form for the longer actions. */
  function handleAction(kind: ApplicantActionKind) {
    if (kind === "review") {
      handleMove("UNDER_REVIEW", "Application moved to review.");
      return;
    }
    if (kind === "shortlist") {
      handleMove("SHORTLISTED", "Applicant shortlisted.");
      return;
    }
    const nextDialog = dialogByAction[kind];
    if (nextDialog) {
      setDialog(nextDialog);
    }
  }

  /** Refreshes the panel and reports a dialog outcome before closing it. */
  async function handleDialogSuccess(message: string) {
    await refresh();
    setToast({ message, tone: "status" });
    setDialog(null);
  }

  return {
    query,
    plan,
    dialog,
    toast,
    isMoving: moveMutation.isPending,
    handleAction,
    handleReject: () => setDialog("reject"),
    handleDialogSuccess,
    closeDialog: () => setDialog(null),
    dismissToast: () => setToast(null),
  };
}
