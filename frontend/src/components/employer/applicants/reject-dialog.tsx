"use client";

import { useState } from "react";

import { Button, Field, Modal, Textarea } from "@/components/ui";

import { getActionErrorMessage } from "./applicant-errors";
import { useMoveApplicant } from "./use-move-applicant";

type RejectDialogProps = {
  /** Opens the confirmation when true. */
  open: boolean;
  /** Identifies the application being rejected. */
  applicationId: string;
  /** Names the applicant in the confirmation copy. */
  applicantName: string;
  /** Names the job in the confirmation copy. */
  jobTitle?: string;
  /** Closes the dialog without changing anything. */
  onClose: () => void;
  /** Reports the result after the service call succeeds. */
  onSuccess: (message: string) => void;
};

/** Confirms a rejection and lets the employer keep a private note. */
export function RejectDialog({
  open,
  applicationId,
  applicantName,
  jobTitle,
  onClose,
  onSuccess,
}: RejectDialogProps) {
  const [note, setNote] = useState("");
  const moveMutation = useMoveApplicant(applicationId);
  const outcome = jobTitle
    ? ` will be told that they were not selected for ${jobTitle}.`
    : " will be told that they were not selected.";

  /** Clears the draft note and any stale error before closing. */
  function handleClose() {
    if (moveMutation.isPending) {
      return;
    }
    setNote("");
    moveMutation.reset();
    onClose();
  }

  /** Rejects the application with the optional private note. */
  function handleReject() {
    moveMutation.mutate(
      { to: "REJECTED", note },
      {
        onSuccess: () => {
          setNote("");
          onSuccess("Application marked not selected.");
        },
      },
    );
  }

  return (
    <Modal
      open={open}
      title="Mark as not selected?"
      onClose={handleClose}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            KEEP APPLICANT
          </Button>
          <Button
            type="button"
            variant="danger-solid"
            loading={moveMutation.isPending}
            onClick={handleReject}
          >
            MARK NOT SELECTED
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <p className="m-0 text-sm text-secondary">
          {applicantName}
          {outcome}
        </p>
        <Field label="Private note" optional hint="Only you can see this note.">
          <Textarea
            value={note}
            maxLength={500}
            onChange={(event) => setNote(event.currentTarget.value)}
          />
        </Field>
        {moveMutation.isError && (
          <p role="alert" className="m-0 text-sm text-danger">
            {getActionErrorMessage(moveMutation.error, "Could not update this application.")}
          </p>
        )}
      </div>
    </Modal>
  );
}
