"use client";

import { useState } from "react";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink, EmptyState, ErrorState, Tabs, Toast } from "@/components/ui";
import type { EmployerPlacement } from "@/types";

import { ReviewableCard } from "./reviewable-card";
import { useEmployerReviews } from "./use-employer-reviews";
import { WorkerReviewDialog } from "./worker-review-dialog";
import { WrittenReviewCard } from "./written-review-card";

const TABS_ID = "worker-reviews";

/** Shows confirmed placements to review and the worker reviews already written. */
export function EmployerReviews() {
  const reviews = useEmployerReviews();
  const [selected, setSelected] = useState<EmployerPlacement | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (!reviews.user || reviews.isPending) {
    return <EmployerLoading label="Loading worker reviews" />;
  }
  if (reviews.isError) {
    return <ErrorState message="We couldn't load worker reviews." onRetry={reviews.retry} />;
  }

  const isToReview = reviews.activeTab === "TO_REVIEW";

  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="AFTER A PLACEMENT" title="REVIEWS" />
      <Tabs
        id={TABS_ID}
        label="Worker reviews"
        tabs={[
          { id: "TO_REVIEW", label: `TO REVIEW (${reviews.counts.TO_REVIEW})` },
          { id: "WRITTEN", label: `WRITTEN (${reviews.counts.WRITTEN})` },
        ]}
        active={reviews.activeTab}
        onChange={reviews.onTabChange}
      />
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${reviews.activeTab}`}
        aria-labelledby={`${TABS_ID}-tab-${reviews.activeTab}`}
        className="grid gap-4"
      >
        {isToReview ? (
          reviews.reviewable.length > 0 ? (
            reviews.reviewable.map((placement) => (
              <ReviewableCard
                key={placement.application.id}
                placement={placement}
                onReview={() => setSelected(placement)}
              />
            ))
          ) : (
            <EmptyState
              title="NO PLACEMENTS TO REVIEW"
              message="Reviews open after both sides confirm a placement."
              action={<ButtonLink href={EMPLOYER_ROUTES.placements}>VIEW PLACEMENTS</ButtonLink>}
            />
          )
        ) : reviews.reviews.length > 0 ? (
          reviews.reviews.map((review) => (
            <WrittenReviewCard
              key={review.id}
              review={review}
              placement={reviews.placementById.get(review.placementId)}
            />
          ))
        ) : (
          <EmptyState
            title="NO REVIEWS YET"
            message="Reviews you write about a worker appear here."
          />
        )}
      </div>

      <WorkerReviewDialog
        placement={selected}
        onClose={() => setSelected(null)}
        onSuccess={() => {
          setSelected(null);
          setToast("Review submitted.");
          reviews.onTabChange("WRITTEN");
        }}
      />
      <Toast message={toast ?? undefined} onDismiss={() => setToast(null)} />
    </div>
  );
}
