import type { Metadata } from "next";

import { EmployerOffers } from "@/components/employer/offers/employer-offers";

/** Names the employer offers list in the browser and the route announcer. */
export const metadata: Metadata = { title: "Offers" };

/** Skips instant-navigation validation because the list waits for client auth. */
export const instant = false;

/** Opens the employer's sent offers and their answers. */
export default function EmployerOffersPage() {
  return <EmployerOffers />;
}
