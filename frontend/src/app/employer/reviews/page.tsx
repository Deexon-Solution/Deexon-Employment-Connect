import type { Metadata } from "next";

import { EmployerReviews } from "@/components/employer/reviews/employer-reviews";

/** Names the worker reviews page in the browser and the route announcer. */
export const metadata: Metadata = { title: "Worker reviews" };

/** Skips instant-navigation validation because the page waits for client auth. */
export const instant = false;

/** Opens confirmed placements to review and reviews already written. */
export default function EmployerReviewsPage() {
  return <EmployerReviews />;
}
