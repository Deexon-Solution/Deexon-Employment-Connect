import type { Metadata } from "next";

import { ApplicantBoard } from "@/components/employer/applicants/applicant-board";

/** Names the job applicant board in the browser and the route announcer. */
export const metadata: Metadata = { title: "Job applicants" };

/** Skips instant-navigation validation because the board waits for client auth. */
export const instant = false;

type EmployerJobApplicantsPageProps = {
  /** Identifies the owned job whose applicants are shown. */
  params: Promise<{ id: string }>;
};

/** Opens the applicant board for one owned job. */
export default async function EmployerJobApplicantsPage({
  params,
}: EmployerJobApplicantsPageProps) {
  const { id } = await params;
  return <ApplicantBoard vacancyId={id} />;
}
