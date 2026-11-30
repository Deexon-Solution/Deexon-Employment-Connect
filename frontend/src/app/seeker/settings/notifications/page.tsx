import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Notification settings",
  "Choose which Deexon updates you receive.",
  true,
);

export default function NotificationSettings() {
  return <PageClient />;
}
