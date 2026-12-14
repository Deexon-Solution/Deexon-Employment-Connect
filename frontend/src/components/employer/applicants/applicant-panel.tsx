"use client";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { ErrorState, Toast } from "@/components/ui";

import { CompleteInterviewDialog } from "./complete-interview-dialog";
import { InterviewDialog } from "./interview-dialog";
import { OfferDialog } from "./offer-dialog";
import { ApplicantPanelFooter } from "./applicant-panel-footer";
import { ApplicantPanelHeader } from "./applicant-panel-header";
import { ApplicantPanelProgress } from "./applicant-panel-progress";
import { ApplicantPanelShell } from "./applicant-panel-shell";
import { ApplicantProcessSections } from "./applicant-process-sections";
import { ApplicantSummarySections } from "./applicant-summary-sections";
import { RejectDialog } from "./reject-dialog";
import { useApplicantPanel } from "./use-applicant-panel";

type ApplicantPanelProps = {
  /** Identifies the applicant shown in the panel. */
  applicationId: string;
  /** Closes the panel by removing the applicant from the URL. */
  onClose: () => void;
};

/** Shows one applicant's profile, progress, and allowed next steps. */
export function ApplicantPanel({ applicationId, onClose }: ApplicantPanelProps) {
  const panel = useApplicantPanel(applicationId);

  if (panel.query.isPending) {
    return (
      <ApplicantPanelShell label="Loading applicant" onClose={onClose}>
        <div className="p-6">
          <EmployerLoading label="Loading this applicant" />
        </div>
      </ApplicantPanelShell>
    );
  }
  if (panel.query.isError || !panel.query.data) {
    return (
      <ApplicantPanelShell label="Applicant" onClose={onClose}>
        <div className="p-6">
          <ErrorState
            message="We couldn't load this applicant."
            onRetry={() => void panel.query.refetch()}
          />
        </div>
      </ApplicantPanelShell>
    );
  }

  const applicant = panel.query.data;
  const application = applicant.application;
  const plan = panel.plan;

  return (
    <ApplicantPanelShell
      label={`${applicant.seeker.fullName}, applicant`}
      onClose={onClose}
      isSuspended={panel.dialog !== null}
      footer={
        plan ? (
          <ApplicantPanelFooter
            plan={plan}
            isMoving={panel.isMoving}
            onAction={panel.handleAction}
            onReject={panel.handleReject}
          />
        ) : undefined
      }
    >
      <ApplicantPanelHeader applicant={applicant} />
      <div className="grid gap-5 px-6 pb-6">
        <ApplicantPanelProgress application={application} />
        <ApplicantSummarySections applicant={applicant} />
        <ApplicantProcessSections application={application} />
      </div>

      <RejectDialog
        open={panel.dialog === "reject"}
        applicationId={applicationId}
        applicantName={applicant.seeker.fullName}
        jobTitle={application.vacancy?.title}
        onClose={panel.closeDialog}
        onSuccess={panel.handleDialogSuccess}
      />
      <InterviewDialog
        open={panel.dialog === "interview"}
        applicationId={applicationId}
        interview={application.interview}
        onClose={panel.closeDialog}
        onSuccess={panel.handleDialogSuccess}
      />
      <CompleteInterviewDialog
        open={panel.dialog === "complete"}
        applicationId={applicationId}
        applicantName={applicant.seeker.fullName}
        onClose={panel.closeDialog}
        onSuccess={panel.handleDialogSuccess}
      />
      <OfferDialog
        open={panel.dialog === "offer"}
        applicationId={applicationId}
        vacancy={application.vacancy}
        onClose={panel.closeDialog}
        onSuccess={panel.handleDialogSuccess}
      />
      <Toast
        message={panel.toast?.message}
        tone={panel.toast?.tone ?? "status"}
        onDismiss={panel.dismissToast}
      />
    </ApplicantPanelShell>
  );
}
