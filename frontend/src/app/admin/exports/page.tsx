import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Exports",
  "Download applications, placements and admin action CSV exports.",
  true,
);

/** Renders the admin exports route. */
export default function ExportsPage() {
  return <PageClient />;
}
