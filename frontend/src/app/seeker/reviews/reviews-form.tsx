"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorState, Skeleton, Toast } from "@/components/ui";
import { ReviewList } from "@/app/seeker/reviews/review-list";
import { ReviewSubmissionForm } from "@/app/seeker/reviews/review-submission-form";
import { listMyReviews, listReviewablePlacements } from "@/services/seeker";

export default function Reviews() {
  const [success, setSuccess] = useState("");
  const placementsQuery = useQuery({
    queryKey: ["reviewable-placements"],
    queryFn: listReviewablePlacements,
  });
  const reviewsQuery = useQuery({ queryKey: ["my-reviews"], queryFn: listMyReviews });
  const placements = placementsQuery.data ?? [];
  const reviews = reviewsQuery.data ?? [];

  function retry() {
    void placementsQuery.refetch();
    void reviewsQuery.refetch();
  }

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Reviews</p>
      <h1 className="mt-3 text-4xl">Share your experience</h1>
      {placementsQuery.isLoading || reviewsQuery.isLoading ? (
        <div className="mt-8 grid gap-4">
          <Skeleton className="h-72" />
          <Skeleton className="h-48" />
        </div>
      ) : placementsQuery.isError || reviewsQuery.isError ? (
        <div className="mt-8">
          <ErrorState onRetry={retry} />
        </div>
      ) : (
        <>
          <ReviewSubmissionForm
            placements={placements}
            onSuccess={() => setSuccess("Review submitted.")}
          />
          <ReviewList reviews={reviews} />
        </>
      )}
      <Toast message={success} />
    </div>
  );
}
