"use client";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink, EmptyState, ErrorState, Tabs } from "@/components/ui";

import { OfferCard } from "./offer-card";
import type { OfferTab } from "./offer-groups";
import { useEmployerOffers } from "./use-employer-offers";

const TABS_ID = "offer-answer";

const EMPTY_COPY: Record<OfferTab, { title: string; message: string }> = {
  WAITING: {
    title: "NO OFFERS WAITING",
    message: "Offers you send appear here until the applicant answers.",
  },
  ACCEPTED: {
    title: "NO ACCEPTED OFFERS",
    message: "Accepted offers move to placements for both sides to confirm.",
  },
  DECLINED: {
    title: "NO DECLINED OFFERS",
    message: "Applicants who decline an offer appear here.",
  },
};

/** Shows sent offers with the applicant's answer and the agreed terms. */
export function EmployerOffers() {
  const offers = useEmployerOffers();

  if (!offers.user || offers.query.isPending) {
    return <EmployerLoading label="Loading offers" />;
  }
  if (offers.query.isError) {
    return (
      <ErrorState
        message="We couldn't load your offers."
        onRetry={() => void offers.query.refetch()}
      />
    );
  }

  const empty = EMPTY_COPY[offers.activeTab];

  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="YOUR PIPELINE" title="Offers" />
      <Tabs
        id={TABS_ID}
        label="Offer answers"
        tabs={offers.tabs}
        active={offers.activeTab}
        onChange={offers.onTabChange}
      />
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${offers.activeTab}`}
        aria-labelledby={`${TABS_ID}-tab-${offers.activeTab}`}
        className="grid gap-4"
      >
        {offers.visibleOffers.length > 0 ? (
          offers.visibleOffers.map((offer) => (
            <OfferCard key={offer.application.id} offer={offer} />
          ))
        ) : (
          <EmptyState
            title={empty.title}
            message={empty.message}
            action={
              offers.activeTab === "WAITING" ? (
                <ButtonLink href={EMPLOYER_ROUTES.applicants}>VIEW APPLICANTS</ButtonLink>
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
