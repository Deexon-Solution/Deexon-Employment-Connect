"use client";

import { Modal } from "@/components/ui";
import type { EmployerPlacement } from "@/types";

import { WorkerReviewForm } from "./worker-review-form";

type WorkerReviewDialogProps = {
  /** Opens the form when the placement is selected. */
  placement: EmployerPlacement | null;
  /** Closes the form without storing a review. */
  onClose: () => void;
  /** Reports the stored review and closes the form. */
  onSuccess: () => void;
};

/** Frames the worker review form in the shared dialog. */
export function WorkerReviewDialog({ placement, onClose, onSuccess }: WorkerReviewDialogProps) {
  const job = placement?.application.vacancy;

  return (
    <Modal open={Boolean(placement)} title="Review the worker" onClose={onClose}>
      {placement && (
        <div className="grid gap-5">
          <div>
            <p className="text-sm font-semibold">{placement.seeker.fullName}</p>
            <p className="text-sm text-secondary">
              {job ? [job.title, job.location].filter(Boolean).join(" · ") : "Placement"}
            </p>
          </div>
          <WorkerReviewForm
            placementId={placement.application.placement.id}
            onSuccess={onSuccess}
          />
        </div>
      )}
    </Modal>
  );
}
