"use client";

import { RatingMarks, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { EmployerPlacement, WorkerReview } from "@/types";

type WrittenReviewCardProps = {
  /** Supplies the rating, comment and performance the employer recorded. */
  review: WorkerReview;
  /** Names the worker and job when the placement is still available. */
  placement?: EmployerPlacement;
};

/** Shows one written worker review with its rating and performance note. */
export function WrittenReviewCard({ review, placement }: WrittenReviewCardProps) {
  const workerName = placement?.seeker.fullName ?? "Worker";
  const job = placement?.application.vacancy;

  return (
    <article className="grid gap-3 rounded-[20px] border border-border/70 bg-surface-raised p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[24px] leading-tight">{workerName}</h3>
          <p className="mt-1 text-sm text-secondary">
            {job ? [job.title, job.location].filter(Boolean).join(" · ") : "Placement"}
          </p>
        </div>
        <StatusBadge status={review.status} />
      </div>
      <RatingMarks rating={review.rating} />
      <p className="text-[15px] leading-[1.7]">{review.comment}</p>
      <div>
        <p className="text-[11px] font-bold tracking-[.12em] text-secondary">
          SKILLS AND PERFORMANCE
        </p>
        <p className="mt-1 text-sm">{review.performance}</p>
      </div>
      <time dateTime={review.createdAt} className="text-[13px] text-muted">
        {formatDate(review.createdAt)}
      </time>
    </article>
  );
}
