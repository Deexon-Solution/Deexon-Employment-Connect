"use client";

import { useState } from "react";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink, EmptyState, ErrorState, Tabs, Toast } from "@/components/ui";

import { PlacementCard } from "./placement-card";
import type { PlacementTab } from "./placement-groups";
import { useEmployerPlacements } from "./use-employer-placements";

const TABS_ID = "placement-confirmation";

const EMPTY_COPY: Record<PlacementTab, { title: string; message: string }> = {
  TO_CONFIRM: {
    title: "NO PLACEMENTS TO CONFIRM",
    message: "Accepted offers appear here for you to confirm the start.",
  },
  CONFIRMED: {
    title: "NO CONFIRMED PLACEMENTS",
    message: "Placements that both sides confirmed appear here.",
  },
};

/** Shows placements that need the employer's confirmation and those already confirmed. */
export function EmployerPlacements() {
  const placements = useEmployerPlacements();
  const [toast, setToast] = useState<string | null>(null);

  if (!placements.user || placements.query.isPending) {
    return <EmployerLoading label="Loading placements" />;
  }
  if (placements.query.isError) {
    return (
      <ErrorState
        message="We couldn't load your placements."
        onRetry={() => void placements.query.refetch()}
      />
    );
  }

  const empty = EMPTY_COPY[placements.activeTab];

  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="YOUR PIPELINE" title="Placements" />
      <Tabs
        id={TABS_ID}
        label="Placement confirmations"
        tabs={placements.tabs}
        active={placements.activeTab}
        onChange={placements.onTabChange}
      />
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${placements.activeTab}`}
        aria-labelledby={`${TABS_ID}-tab-${placements.activeTab}`}
        className="grid gap-4"
      >
        {placements.visiblePlacements.length > 0 ? (
          placements.visiblePlacements.map((placement) => (
            <PlacementCard
              key={placement.application.id}
              placement={placement}
              onConfirmed={() => setToast("Placement confirmed.")}
            />
          ))
        ) : (
          <EmptyState
            title={empty.title}
            message={empty.message}
            action={
              placements.activeTab === "TO_CONFIRM" ? (
                <ButtonLink href={EMPLOYER_ROUTES.offers}>VIEW OFFERS</ButtonLink>
              ) : undefined
            }
          />
        )}
      </div>
      <Toast message={toast ?? undefined} onDismiss={() => setToast(null)} />
    </div>
  );
}
