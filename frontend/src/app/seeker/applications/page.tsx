import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Applications",
  "Track your Deexon job applications and their current status.",
  true,
);

export default function Applications() {
  return <PageClient />;
}
