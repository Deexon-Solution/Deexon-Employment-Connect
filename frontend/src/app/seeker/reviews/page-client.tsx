"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Button,
  EmptyState,
  ErrorState,
  Modal,
  PageHeader,
  Skeleton,
  Tabs,
  Toast,
} from "@/components/ui";
import { formatDate } from "@/lib/format";
import { listMyReviews, listReviewablePlacements } from "@/services/seeker";
import type { ReviewablePlacement } from "@/services/seeker";

import { ReviewList } from "./review-list";
import { ReviewSubmissionForm } from "./review-submission-form";

export default function Reviews() {
  const [tab, setTab] = useState("to-review");
  const [selected, setSelected] = useState<ReviewablePlacement | null>(null);
  const [toast, setToast] = useState("");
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

  const loading = placementsQuery.isPending || reviewsQuery.isPending;
  const error = placementsQuery.isError || reviewsQuery.isError;

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="AFTER A PLACEMENT" title="Reviews" />
      <Tabs
        tabs={[
          { id: "to-review", label: "TO REVIEW" },
          { id: "written", label: "WRITTEN" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {loading ? (
        <div className="grid gap-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : error ? (
        <ErrorState onRetry={retry} />
      ) : tab === "to-review" ? (
        placements.length ? (
          <div className="grid gap-4">
            {placements.map((placement) => (
              <article
                key={placement.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-[20px] border border-border/70 bg-surface-raised p-6"
              >
                <div>
                  <h2 className="font-display text-[24px] leading-tight">
                    {placement.employerName}
                  </h2>
                  <p className="mt-1 text-sm">{placement.vacancyTitle}</p>
                  <p className="mt-1 text-[13px] text-muted">
                    Started {formatDate(placement.confirmedAt)}
                  </p>
                </div>
                <Button variant="outline" onClick={() => setSelected(placement)}>
                  WRITE A REVIEW
                </Button>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No placements to review"
            message="Reviews open after both sides confirm a placement."
          />
        )
      ) : reviews.length ? (
        <ReviewList reviews={reviews} />
      ) : (
        <EmptyState
          title="No reviews yet"
          message="Reviews you write about a placement appear here."
        />
      )}

      <Modal open={Boolean(selected)} title="Write a review" onClose={() => setSelected(null)}>
        {selected && (
          <ReviewSubmissionForm
            placement={selected}
            onSuccess={() => {
              setSelected(null);
              setTab("written");
              setToast("Review submitted.");
            }}
          />
        )}
      </Modal>
      <Toast message={toast} onDismiss={() => setToast("")} />
    </div>
  );
}
