"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/services/auth";
import { listOffers } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";

import { buildOfferTabs, groupOffers, type OfferTab } from "./offer-groups";

/** Loads the employer's sent offers and keeps the answer tab on this screen. */
export function useEmployerOffers() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<OfferTab>("WAITING");
  const keys = user ? employerKeys.forUser(user.id) : null;
  const query = useQuery({
    queryKey: keys ? keys.offers : ["employer", "signed-out", "offers"],
    queryFn: listOffers,
    enabled: Boolean(user),
  });
  const offers = useMemo(() => query.data ?? [], [query.data]);
  const groups = useMemo(() => groupOffers(offers), [offers]);
  const tabs = useMemo(() => buildOfferTabs(groups), [groups]);

  return {
    user,
    query,
    activeTab,
    tabs,
    visibleOffers: groups[activeTab],
    isAccepted: activeTab === "ACCEPTED",
    onTabChange: (tab: string) => setActiveTab(tab as OfferTab),
  };
}
