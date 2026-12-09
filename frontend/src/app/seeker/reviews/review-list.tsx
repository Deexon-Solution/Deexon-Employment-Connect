import { StatusBadge } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import { getEmployer } from "@/services/seeker";
import type { Review } from "@/types";

function RatingMarks({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          aria-hidden="true"
          className={cn("size-4 border border-ink", value <= rating ? "bg-accent" : "bg-surface")}
        />
      ))}
    </div>
  );
}

export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <div className="grid gap-4">
      {reviews.map((review) => {
        const employer = getEmployer(review.employerId);
        return (
          <article key={review.id} className="border border-border bg-surface-raised p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-[24px] uppercase leading-tight">
                  {employer.name}
                </h3>
                <div className="mt-2">
                  <RatingMarks rating={review.rating} />
                </div>
              </div>
              <StatusBadge status={review.status} />
            </div>
            <p className="mt-4 text-[15px]">{review.comment}</p>
            <p className="mt-3 text-[13px] text-muted">
              <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
            </p>
          </article>
        );
      })}
    </div>
  );
}
