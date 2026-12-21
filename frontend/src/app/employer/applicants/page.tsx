import type { Metadata } from "next";

import { ApplicantBoard } from "@/components/employer/applicants/applicant-board";

/** Names the applicant board in the browser and the route announcer. */
export const metadata: Metadata = { title: "Applicants" };

/** Skips instant-navigation validation because the board waits for client auth. */
export const instant = false;

/** Opens every applicant across the employer's jobs. */
export default function EmployerApplicantsPage() {
  return <ApplicantBoard />;
}
