import { pageMetadata } from "@/lib/metadata";
import PageClient from "./page-client";

export const metadata = pageMetadata(
  "Settings",
  "Manage your account, profiles, notifications and data on DX Connect.",
  true,
);

export default function SettingsPage() {
  return <PageClient />;
}
