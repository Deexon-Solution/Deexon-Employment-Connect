"use client";

import Link from "next/link";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { Button, ButtonLink, Toast } from "@/components/ui";
import type { EmployerVacancy } from "@/types";

import { JobCloseDialog } from "./job-close-dialog";
import { JobDemoPanel } from "./job-demo-panel";
import { useJobDetailActions } from "./use-job-detail-actions";

type JobDetailActionsProps = {
  /** Supplies the job status that decides which actions appear. */
  vacancy: EmployerVacancy;
  /** Scopes cache updates to the signed-in employer account. */
  userId: string;
  /** Enables submit only for a verified business. */
  isVerified: boolean;
};

/** Shows the status-gated actions for one job with their confirmations. */
export function JobDetailActions({ vacancy, userId, isVerified }: JobDetailActionsProps) {
  const actions = useJobDetailActions({ vacancy, userId });
  const detailHref = `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        {actions.isEditable && (
          <ButtonLink href={`${detailHref}/edit`} prefetch={false} variant="outline">
            Edit
          </ButtonLink>
        )}
        <Button
          type="button"
          variant="outline"
          loading={actions.isDuplicating}
          onClick={actions.onDuplicate}
        >
          Duplicate
        </Button>
        {vacancy.moderationStatus === "LIVE" && (
          <Button type="button" variant="danger" onClick={actions.onCloseRequest}>
            Close
          </Button>
        )}
        {actions.isEditable &&
          (isVerified ? (
            <Button type="button" loading={actions.isSubmitting} onClick={actions.onSubmit}>
              Submit for review
            </Button>
          ) : (
            <Button type="button" disabled>
              Submit for review
            </Button>
          ))}
      </div>
      {actions.isEditable && !isVerified && (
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
      {actions.canSimulate && vacancy.moderationStatus === "PENDING_REVIEW" && (
        <JobDemoPanel
          isApproving={actions.isApproving}
          isRequestingChanges={actions.isRequestingChanges}
          onApprove={actions.onApprove}
          onRequestChanges={actions.onRequestChanges}
        />
      )}
      <JobCloseDialog
        vacancy={actions.vacancyToClose}
        userId={userId}
        onClose={actions.onCloseDialog}
        onClosed={actions.onClosed}
      />
      <Toast
        message={actions.toast?.message}
        tone={actions.toast?.tone ?? "status"}
        onDismiss={actions.onDismissToast}
      />
    </div>
  );
}
