import type { Metadata } from "next";

import { JobDetail } from "@/components/employer/jobs/job-detail";

/** Names one job in the browser and the route announcer. */
export const metadata: Metadata = { title: "Job details" };

/** Skips instant-navigation validation because the detail waits for client auth. */
export const instant = false;

type EmployerJobPageProps = {
  /** Identifies the owned job opened on this page. */
  params: Promise<{ id: string }>;
};

/** Opens one owned job with its facts and applicant stage counts. */
export default async function EmployerJobPage({ params }: EmployerJobPageProps) {
  const { id } = await params;
  return <JobDetail vacancyId={id} />;
}
