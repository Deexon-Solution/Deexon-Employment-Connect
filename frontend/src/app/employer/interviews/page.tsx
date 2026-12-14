import type { Metadata } from "next";

import { EmployerInterviews } from "@/components/employer/interviews/employer-interviews";

/** Names the interview list in the browser and the route announcer. */
export const metadata: Metadata = { title: "Interviews" };

/** Skips instant-navigation validation because the list waits for client auth. */
export const instant = false;

/** Opens the employer's upcoming and past interviews. */
export default function EmployerInterviewsPage() {
  return <EmployerInterviews />;
}
