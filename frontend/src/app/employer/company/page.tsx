import type { Metadata } from "next";

import { EmployerCompany } from "@/components/employer/company/employer-company";

/** Names the company profile page in the browser and the route announcer. */
export const metadata: Metadata = { title: "Company profile" };

/** Skips instant-navigation validation because the page waits for client auth. */
export const instant = false;

/** Opens the employer's public company profile and verification documents. */
export default function EmployerCompanyPage() {
  return <EmployerCompany />;
}
