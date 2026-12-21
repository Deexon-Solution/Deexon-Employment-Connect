import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Reports",
  "Review reports made against reviews and job listings.",
  true,
);

/** Renders the reports moderation route. */
export default function ReportsPage() {
  return <PageClient />;
}
