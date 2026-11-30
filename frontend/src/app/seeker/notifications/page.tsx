import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Notifications",
  "Read your Deexon application updates and safety notifications.",
  true,
);

export default function Notifications() {
  return <PageClient />;
}
