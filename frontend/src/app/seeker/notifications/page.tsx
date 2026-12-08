import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Notifications",
  "Read your DX Connect application updates and safety notifications.",
  true,
);

export default function Notifications() {
  return <PageClient />;
}
