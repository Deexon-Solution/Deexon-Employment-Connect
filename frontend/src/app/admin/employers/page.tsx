import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Employer verification",
  "Review employer businesses waiting for verification.",
  true,
);

/** Renders the employer verification route. */
export default function EmployersPage() {
  return <PageClient />;
}
