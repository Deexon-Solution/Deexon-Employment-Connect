"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/services/auth";
import { listPlacements } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";

import { buildPlacementTabs, groupPlacements, type PlacementTab } from "./placement-groups";

/** Loads placements and keeps the confirmation tab on this screen. */
export function useEmployerPlacements() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<PlacementTab>("TO_CONFIRM");
  const keys = user ? employerKeys.forUser(user.id) : null;
  const query = useQuery({
    queryKey: keys ? keys.placements : ["employer", "signed-out", "placements"],
    queryFn: listPlacements,
    enabled: Boolean(user),
  });
  const placements = useMemo(() => query.data ?? [], [query.data]);
  const groups = useMemo(() => groupPlacements(placements), [placements]);
  const tabs = useMemo(() => buildPlacementTabs(groups), [groups]);

  return {
    user,
    query,
    activeTab,
    tabs,
    visiblePlacements: groups[activeTab],
    onTabChange: (tab: string) => setActiveTab(tab as PlacementTab),
  };
}
