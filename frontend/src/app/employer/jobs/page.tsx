import type { Metadata } from "next";

import { MyJobs } from "@/components/employer/jobs/my-jobs";

/** Names the employer jobs list in the browser and route announcer. */
export const metadata: Metadata = { title: "Your jobs" };

/** Skips instant-navigation validation because the list waits for client auth. */
export const instant = false;

/** Opens the employer's own jobs inside the signed-in employer shell. */
export default function EmployerJobsPage() {
  return <MyJobs />;
}
