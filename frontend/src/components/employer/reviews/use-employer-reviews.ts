"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/services/auth";
import { listPlacements } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";
import { listMyWorkerReviews, listReviewablePlacements } from "@/services/employer/reviews";

type ReviewTab = "TO_REVIEW" | "WRITTEN";

/** Loads reviewable placements, written reviews, and the placements they refer to. */
export function useEmployerReviews() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ReviewTab>("TO_REVIEW");
  const keys = user ? employerKeys.forUser(user.id) : null;
  const reviewableQuery = useQuery({
    queryKey: keys ? keys.reviewablePlacements : ["employer", "signed-out", "reviewable"],
    queryFn: listReviewablePlacements,
    enabled: Boolean(user),
  });
  const reviewsQuery = useQuery({
    queryKey: keys ? keys.workerReviews : ["employer", "signed-out", "worker-reviews"],
    queryFn: listMyWorkerReviews,
    enabled: Boolean(user),
  });
  const placementsQuery = useQuery({
    queryKey: keys ? keys.placements : ["employer", "signed-out", "placements"],
    queryFn: listPlacements,
    enabled: Boolean(user),
  });

  const reviewable = useMemo(() => reviewableQuery.data ?? [], [reviewableQuery.data]);
  const reviews = useMemo(() => reviewsQuery.data ?? [], [reviewsQuery.data]);
  const placementById = useMemo(
    () =>
      new Map(
        (placementsQuery.data ?? []).map((placement) => [
          placement.application.placement.id,
          placement,
        ]),
      ),
    [placementsQuery.data],
  );
  const queries = [reviewableQuery, reviewsQuery, placementsQuery];

  return {
    user,
    activeTab,
    reviewable,
    reviews,
    placementById,
    isPending: queries.some((query) => query.isPending),
    isError: queries.some((query) => query.isError),
    retry: () => queries.forEach((query) => void query.refetch()),
    counts: { TO_REVIEW: reviewable.length, WRITTEN: reviews.length },
    onTabChange: (tab: string) => setActiveTab(tab as ReviewTab),
  };
}
