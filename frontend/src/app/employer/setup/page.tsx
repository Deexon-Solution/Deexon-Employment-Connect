import type { Metadata } from "next";

import { EmployerSetup } from "@/components/employer/setup/employer-setup";

/** Labels business verification in the browser and the route announcer. */
export const metadata: Metadata = { title: "Set up your business" };

/** Skips instant-navigation validation because the setup form waits for client auth. */
export const instant = false;

/** Opens verification setup inside the signed-in employer shell. */
export default function EmployerSetupPage() {
  return <EmployerSetup />;
}
