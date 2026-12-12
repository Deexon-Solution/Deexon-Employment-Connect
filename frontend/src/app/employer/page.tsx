import type { Metadata } from "next";

import { EmployerEntry } from "@/components/employer/employer-entry";

/** Labels the signed-in employer entry point. */
export const metadata: Metadata = { title: "Employer" };

/** Skips instant-navigation validation because the entry waits for client auth. */
export const instant = false;

/** Opens the workspace selected for the signed-in business. */
export default function EmployerPage() {
  return <EmployerEntry />;
}
