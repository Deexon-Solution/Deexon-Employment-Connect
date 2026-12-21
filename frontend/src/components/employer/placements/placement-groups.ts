import type { EmployerPlacement } from "@/types";

/** Names the placement groups shown on the placements page. */
export type PlacementTab = "TO_CONFIRM" | "CONFIRMED";

/** Lists the placement groups in the order the employer checks them. */
export const PLACEMENT_TABS: Array<{ id: PlacementTab; label: string }> = [
  { id: "TO_CONFIRM", label: "To confirm" },
  { id: "CONFIRMED", label: "Confirmed" },
];

/** Splits placements by whether the employer has already confirmed them. */
export function groupPlacements(
  placements: EmployerPlacement[],
): Record<PlacementTab, EmployerPlacement[]> {
  const groups: Record<PlacementTab, EmployerPlacement[]> = { TO_CONFIRM: [], CONFIRMED: [] };
  for (const placement of placements) {
    const tab = placement.confirmations.employer ? "CONFIRMED" : "TO_CONFIRM";
    groups[tab].push(placement);
  }
  return groups;
}

/** Adds the current totals to each placement tab. */
export function buildPlacementTabs(groups: Record<PlacementTab, EmployerPlacement[]>) {
  return PLACEMENT_TABS.map((tab) => ({
    id: tab.id,
    label: `${tab.label.toUpperCase()} (${groups[tab.id].length})`,
  }));
}
