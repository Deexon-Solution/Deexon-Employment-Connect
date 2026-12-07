import { Card, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Review } from "@/types";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <div className="mt-8 grid gap-4">
      <h2 className="text-xl">Reviews you have written</h2>
      {reviews.length ? (
        reviews.map((review) => (
          <Card key={review.id}>
            <p className="text-xs text-muted">
              {review.rating}/5 · {review.status.replaceAll("_", " ")}
            </p>
            <p className="mt-3">{review.comment}</p>
            <p className="mt-2 text-xs text-muted">
              <time dateTime={review.createdAt}>{formatDate(review.createdAt)}</time>
            </p>
          </Card>
        ))
      ) : (
        <EmptyState title="You have not written any reviews" />
      )}
    </div>
  );
}
