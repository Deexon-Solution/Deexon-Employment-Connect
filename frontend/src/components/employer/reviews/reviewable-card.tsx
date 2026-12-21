"use client";

import { Button, Card } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { EmployerPlacement } from "@/types";

type ReviewableCardProps = {
  /** Supplies the confirmed placement the employer can review. */
  placement: EmployerPlacement;
  /** Opens the review form for this placement. */
  onReview: () => void;
};

/** Shows one confirmed placement with the worker and the review action. */
export function ReviewableCard({ placement, onReview }: ReviewableCardProps) {
  const { application, seeker } = placement;
  const job = application.vacancy;
  const confirmedAt = application.placement.confirmedAt;

  return (
    <Card className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="font-display text-[24px] uppercase leading-tight">{seeker.fullName}</h2>
        <p className="mt-1 text-sm">
          {job ? [job.title, job.location].filter(Boolean).join(" · ") : "Job unavailable"}
        </p>
        {confirmedAt && (
          <p className="mt-1 text-[13px] text-muted">
            Placement confirmed {formatDate(confirmedAt)}
          </p>
        )}
      </div>
      <Button type="button" variant="outline" onClick={onReview}>
        WRITE A REVIEW
      </Button>
    </Card>
  );
}
