"use client";

import { Button, Modal } from "@/components/ui";

import { getActionErrorMessage } from "../applicants/applicant-errors";
import { useConfirmPlacement } from "./use-confirm-placement";

type PlacementConfirmDialogProps = {
  /** Opens the confirmation when true. */
  open: boolean;
  /** Identifies the placement's application. */
  applicationId: string;
  /** Names the applicant in the confirmation copy. */
  applicantName: string;
  /** Closes the dialog without changing anything. */
  onClose: () => void;
  /** Reports the result after the placement is confirmed. */
  onSuccess: (message: string) => void;
};

/** Confirms that the employer agrees the applicant started work. */
export function PlacementConfirmDialog({
  open,
  applicationId,
  applicantName,
  onClose,
  onSuccess,
}: PlacementConfirmDialogProps) {
  const mutation = useConfirmPlacement(applicationId);

  /** Keeps the dialog open while the confirmation is saving. */
  function handleClose() {
    if (mutation.isPending) {
      return;
    }
    mutation.reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Confirm this placement?"
      onClose={handleClose}
      footer={
        <>
          <Button type="button" variant="outline" onClick={handleClose}>
            CANCEL
          </Button>
          <Button
            type="button"
            loading={mutation.isPending}
            onClick={() =>
              mutation.mutate(undefined, {
                onSuccess: () => onSuccess("Placement confirmed."),
              })
            }
          >
            CONFIRM PLACEMENT
          </Button>
        </>
      }
    >
      <div className="grid gap-3">
        <p className="m-0 text-sm text-secondary">
          This records that {applicantName} started work. A placement is confirmed only when both
          sides agree.
        </p>
        {mutation.isError && (
          <p role="alert" className="m-0 text-sm text-danger">
            {getActionErrorMessage(mutation.error, "Could not confirm this placement.")}
          </p>
        )}
      </div>
    </Modal>
  );
}
