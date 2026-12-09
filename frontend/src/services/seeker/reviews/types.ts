import type { Review } from "@/types";

export type ReviewablePlacement = {
  id: string;
  employerId: string;
  employerName: string;
  vacancyTitle: string;
  confirmedAt?: string;
};

export type CreateReviewInput = {
  placementId: string;
  employerId: string;
  rating: number;
  comment: string;
};

export type ReviewService = {
  createReview: (input: CreateReviewInput) => Promise<Review>;
  listReviewablePlacements: () => Promise<ReviewablePlacement[]>;
  listMyReviews: () => Promise<Review[]>;
  listEmployerReviews: (employerId: string) => Promise<Review[]>;
};
