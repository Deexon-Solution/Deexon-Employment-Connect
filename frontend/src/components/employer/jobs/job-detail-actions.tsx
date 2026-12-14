"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { Button, ButtonLink, Toast } from "@/components/ui";
import { USE_MOCKS } from "@/services/config";
import {
  duplicateVacancy,
  simulateAdminDecision,
  submitVacancy,
} from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import type { EmployerVacancy } from "@/types";

import { JobCloseDialog } from "./job-close-dialog";
import { canEditVacancy } from "./job-tabs";

const CAN_SIMULATE = process.env.NODE_ENV === "development" && USE_MOCKS;

type ActionsToast = {
  /** Shows the latest action outcome. */
  message: string;
  /** Uses the error tone for a failed service call. */
  tone: "status" | "error";
};

type JobDetailActionsProps = {
  /** Supplies the job status that decides which actions appear. */
  vacancy: EmployerVacancy;
  /** Scopes cache updates to the signed-in employer account. */
  userId: string;
  /** Enables submit only for a verified business. */
  isVerified: boolean;
};

/** Reads a readable message from an unknown service failure. */
function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

/** Runs edit, duplicate, close, submit, and demo moderation actions. */
export function JobDetailActions({ vacancy, userId, isVerified }: JobDetailActionsProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [vacancyToClose, setVacancyToClose] = useState<EmployerVacancy | null>(null);
  const [actionsToast, setActionsToast] = useState<ActionsToast | null>(null);
  const keys = employerKeys.forUser(userId);
  const isEditable = canEditVacancy(vacancy);
  const detailHref = `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`;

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
      setActionsToast({
        message: getErrorMessage(error, "Could not duplicate this job."),
        tone: "error",
      });
    },
  });

  const submitMutation = useMutation({
    mutationFn: () => submitVacancy(vacancy.id),
    onSuccess: async () => {
      await invalidateVacancyQueries();
      setActionsToast({
        message: "Submitted for review. We'll tell you when it's live.",
        tone: "status",
      });
    },
    onError: (error) => {
      setActionsToast({
        message: getErrorMessage(error, "Could not submit this job."),
        tone: "error",
      });
    },
  });

  const approveMutation = useMutation({
    mutationFn: () => simulateAdminDecision(vacancy.id, "approve"),
    onSuccess: async () => {
      await invalidateVacancyQueries();
      setActionsToast({
        message: "Demo approval applied. This job is now live.",
        tone: "status",
      });
    },
    onError: (error) => {
      setActionsToast({
        message: getErrorMessage(error, "Could not apply the demo approval."),
        tone: "error",
      });
    },
  });

  const changesMutation = useMutation({
    mutationFn: () => simulateAdminDecision(vacancy.id, "request_changes"),
    onSuccess: async () => {
      await invalidateVacancyQueries();
      setActionsToast({
        message: "Demo changes requested applied.",
        tone: "status",
      });
    },
    onError: (error) => {
      setActionsToast({
        message: getErrorMessage(error, "Could not apply the demo request."),
        tone: "error",
      });
    },
  });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        {isEditable && (
          <ButtonLink href={`${detailHref}/edit`} prefetch={false} variant="outline">
            Edit
          </ButtonLink>
        )}
        <Button
          type="button"
          variant="outline"
          loading={duplicateMutation.isPending}
          onClick={() => duplicateMutation.mutate()}
        >
          Duplicate
        </Button>
        {vacancy.moderationStatus === "LIVE" && (
          <Button type="button" variant="danger" onClick={() => setVacancyToClose(vacancy)}>
            Close
          </Button>
        )}
        {isEditable &&
          (isVerified ? (
            <Button
              type="button"
              loading={submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
            >
              Submit for review
            </Button>
          ) : (
            <Button type="button" disabled>
              Submit for review
            </Button>
          ))}
      </div>
      {isEditable && !isVerified && (
        <p className="text-sm text-secondary">
          Your business must be verified before you can submit a job for review.{" "}
          <Link
            href={EMPLOYER_ROUTES.setup}
            prefetch={false}
            className="font-semibold text-ink underline underline-offset-2"
          >
            Check your verification status
          </Link>
        </p>
      )}
      {CAN_SIMULATE && vacancy.moderationStatus === "PENDING_REVIEW" && (
        <div className="grid gap-3 border border-dashed border-muted p-4">
          <p className="flex flex-wrap items-center gap-2">
            <span className="label-caps border border-border px-2 py-1 text-[10px]">DEV ONLY</span>
            <span className="text-sm text-secondary">Demo moderation controls</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              loading={approveMutation.isPending}
              disabled={changesMutation.isPending}
              onClick={() => approveMutation.mutate()}
            >
              Simulate admin approval
            </Button>
            <Button
              type="button"
              variant="outline"
              loading={changesMutation.isPending}
              disabled={approveMutation.isPending}
              onClick={() => changesMutation.mutate()}
            >
              Simulate changes requested
            </Button>
          </div>
        </div>
      )}
      <JobCloseDialog
        vacancy={vacancyToClose}
        userId={userId}
        onClose={() => setVacancyToClose(null)}
        onClosed={() => {
          void invalidateVacancyQueries();
          setActionsToast({
            message: "Job closed. It no longer appears in search.",
            tone: "status",
          });
        }}
      />
      <Toast
        message={actionsToast?.message}
        tone={actionsToast?.tone ?? "status"}
        onDismiss={() => setActionsToast(null)}
      />
    </div>
  );
}
