"use client";

import { useMutation } from "@tanstack/react-query";

import { Button, Modal } from "@/components/ui";
import { markInterviewCompleted } from "@/services/employer/applicants";

import { getActionErrorMessage } from "./applicant-errors";

type CompleteInterviewDialogProps = {
  /** Opens the confirmation when true. */
  open: boolean;
  /** Identifies the application whose interview finished. */
  applicationId: string;
  /** Names the applicant in the confirmation copy. */
  applicantName: string;
  /** Closes the dialog without changing anything. */
  onClose: () => void;
  /** Reports the result after the service call succeeds. */
  onSuccess: (message: string) => void;
};

/** Confirms that the employer has finished the interview. */
export function CompleteInterviewDialog({
  open,
  applicationId,
  applicantName,
  onClose,
  onSuccess,
}: CompleteInterviewDialogProps) {
  const completeMutation = useMutation({
    mutationFn: () => markInterviewCompleted(applicationId),
    onSuccess: () => onSuccess("Interview marked completed."),
  });

  /** Keeps the dialog open while a completion is already saving. */
  function handleClose() {
    if (completeMutation.isPending) {
      return;
    }
    completeMutation.reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Interview completed?"
      onClose={handleClose}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            KEEP OPEN
          </Button>
          <Button
            type="button"
            loading={completeMutation.isPending}
            onClick={() => completeMutation.mutate()}
          >
            MARK COMPLETED
          </Button>
        </>
      }
    >
      <div className="grid gap-3">
        <p className="m-0 text-sm text-secondary">
          {applicantName} will move to the offer stage so you can send the agreed terms.
        </p>
        {completeMutation.isError && (
          <p role="alert" className="m-0 text-sm text-danger">
            {getActionErrorMessage(completeMutation.error, "Could not complete this interview.")}
          </p>
        )}
      </div>
    </Modal>
  );
}
