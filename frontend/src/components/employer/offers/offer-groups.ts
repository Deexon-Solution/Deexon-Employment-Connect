import type { EmployerOffer } from "@/types";

/** Names the offer answer groups shown on the offers page. */
export type OfferTab = "WAITING" | "ACCEPTED" | "DECLINED";

/** Lists the answer groups in the order the employer checks them. */
export const OFFER_TABS: Array<{ id: OfferTab; label: string }> = [
  { id: "WAITING", label: "Waiting" },
  { id: "ACCEPTED", label: "Accepted" },
  { id: "DECLINED", label: "Declined" },
];

const STATUS_BY_TAB: Record<OfferTab, EmployerOffer["application"]["status"]> = {
  WAITING: "OFFER",
  ACCEPTED: "PLACEMENT",
  DECLINED: "OFFER_DECLINED",
};

/** Sorts sent offers into waiting, accepted and declined answers. */
export function groupOffers(offers: EmployerOffer[]): Record<OfferTab, EmployerOffer[]> {
  const groups: Record<OfferTab, EmployerOffer[]> = { WAITING: [], ACCEPTED: [], DECLINED: [] };
  for (const offer of offers) {
    const tab = OFFER_TABS.find(({ id }) => STATUS_BY_TAB[id] === offer.application.status)?.id;
    if (tab) {
      groups[tab].push(offer);
    }
  }
  return groups;
}

/** Adds the current totals to each answer tab. */
export function buildOfferTabs(groups: Record<OfferTab, EmployerOffer[]>) {
  return OFFER_TABS.map((tab) => ({
    id: tab.id,
    label: `${tab.label.toUpperCase()} (${groups[tab.id].length})`,
  }));
}
