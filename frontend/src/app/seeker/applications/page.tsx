import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Applications",
  "Track your DX Connect job applications and their current status.",
  true,
);

export default function Applications() {
  return <PageClient />;
}
