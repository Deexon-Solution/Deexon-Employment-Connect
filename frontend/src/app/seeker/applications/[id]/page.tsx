import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Application details",
  "View the status, interview details, and offer for a DX Connect application.",
  true,
);

export default function ApplicationDetail() {
  return <PageClient />;
}
