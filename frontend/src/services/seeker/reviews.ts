import { employers, reviews, vacancies } from "@/mocks/seeker";
import { store, wait } from "./helpers";
import type { Review } from "@/types";

export type ReviewablePlacement = { id: string; employerId: string; employerName: string; vacancyTitle: string; confirmedAt?: string };
export async function createReview(input: { placementId: string; employerId: string; rating: number; comment: string }) { if (reviews.some((review) => review.placementId === input.placementId && review.reviewerId === store.profile.userId)) throw new Error("You already reviewed this placement."); const application = store.applications.find((item) => item.placement?.id === input.placementId); if (!application?.placement?.confirmed) throw new Error("Reviews are available after placement is confirmed."); const review = { id: `review-${Date.now()}`, ...input, reviewerId: store.profile.userId, status: "VISIBLE" as const, createdAt: new Date().toISOString() }; reviews.push(review); return wait(review); }
export async function listReviewablePlacements() {
  const reviewed = new Set(reviews.filter((review) => review.reviewerId === store.profile.userId).map((review) => review.placementId));
  const result: ReviewablePlacement[] = [];
  for (const application of store.applications) {
    const placement = application.placement;
    if (application.seekerId !== store.profile.userId || !placement?.confirmed || reviewed.has(placement.id)) continue;
    const vacancy = vacancies.find((item) => item.id === application.vacancyId);
    const employer = employers.find((item) => item.id === vacancy?.employerId);
    if (!vacancy || !employer) continue;
    result.push({ id: placement.id, employerId: employer.id, employerName: employer.name, vacancyTitle: vacancy.title, confirmedAt: placement.confirmedAt });
  }
  return wait(result);
}
export async function listMyReviews(): Promise<Review[]> { return wait(reviews.filter((review) => review.reviewerId === store.profile.userId)); }
