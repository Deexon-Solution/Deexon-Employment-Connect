import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Job moderation",
  "Review jobs waiting for moderation before they go live.",
  true,
);

/** Renders the job moderation route. */
export default function JobsPage() {
  return <PageClient />;
}
