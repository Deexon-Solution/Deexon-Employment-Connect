import type { Metadata } from "next";

import { EmployerSettings } from "@/components/employer/settings/employer-settings";

/** Names the employer settings page in the browser and the route announcer. */
export const metadata: Metadata = { title: "Settings" };

/** Skips instant-navigation validation because the page waits for client auth. */
export const instant = false;

/** Opens the employer account, profile, notification and data settings. */
export default function EmployerSettingsPage() {
  return <EmployerSettings />;
}
