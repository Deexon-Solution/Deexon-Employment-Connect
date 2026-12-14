import type { Metadata } from "next";

import { JobForm } from "@/components/employer/jobs/job-form";

/** Names job editing in the browser and the route announcer. */
export const metadata: Metadata = { title: "Edit job" };

/** Skips instant-navigation validation because the form waits for client auth. */
export const instant = false;

type EditEmployerJobPageProps = {
  /** Identifies the job opened in the posting form. */
  params: Promise<{ id: string }>;
};

/** Opens a saved draft or returned job in the four-step form. */
export default async function EditEmployerJobPage({ params }: EditEmployerJobPageProps) {
  const { id } = await params;
  return <JobForm vacancyId={id} />;
}
