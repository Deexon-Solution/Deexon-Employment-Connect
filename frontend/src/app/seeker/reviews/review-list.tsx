import { RatingMarks, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { getEmployer } from "@/services/seeker";
import type { Review } from "@/types";

/** Names the reviewed business: the API sends it; demo data falls back to the employer lookup. */
function businessName(review: Review): string {
  if (review.employerName) {
    return review.employerName;
  }
  try {
    return getEmployer(review.employerId).name;
  } catch {
    return "Business";
  }
}

/** Lists the seeker's own reviews with rating, status and date. */
export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <div className="grid gap-4">
      {reviews.map((review) => {
        return (
          <article
            key={review.id}
            className="rounded-[20px] border border-border/70 bg-surface-raised p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-[24px] leading-tight">{businessName(review)}</h3>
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
