import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Notification settings",
  "Choose which DX Connect updates you receive.",
  true,
);

export default function NotificationSettings() {
  return <PageClient />;
}
