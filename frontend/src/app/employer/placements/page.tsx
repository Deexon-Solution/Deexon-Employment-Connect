import type { Metadata } from "next";

import { EmployerPlacements } from "@/components/employer/placements/employer-placements";

/** Names the employer placements list in the browser and the route announcer. */
export const metadata: Metadata = { title: "Placements" };

/** Skips instant-navigation validation because the list waits for client auth. */
export const instant = false;

/** Opens placements that need the employer's confirmation. */
export default function EmployerPlacementsPage() {
  return <EmployerPlacements />;
}
