import type { Metadata } from "next";

import { JobForm } from "@/components/employer/jobs/job-form";

/** Names job posting in the browser and the route announcer. */
export const metadata: Metadata = { title: "Post a job" };

/** Skips instant-navigation validation because the form waits for client auth. */
export const instant = false;

/** Opens a blank four-step job posting form for the employer. */
export default function NewEmployerJobPage() {
  return <JobForm />;
}
