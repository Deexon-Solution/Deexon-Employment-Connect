"use client";

import { useState } from "react";

import { Chip, FilterButton, SectionLabel, StatusBadge, Tabs, VerifiedMark } from "@/components/ui";

const statuses = [
  "submitted",
  "under_review",
  "pending",
  "pending_review",
  "pending_moderation",
  "not_submitted",
  "draft",
  "shortlisted",
  "changes_requested",
  "more_info_needed",
  "needs_info",
  "interview_scheduled",
  "interview_completed",
  "offer",
  "placement",
  "approved",
  "verified",
  "open",
  "visible",
  "rejected",
  "offer_declined",
  "declined",
  "closed",
  "hidden",
  "withdrawn",
  "suspended",
  "removed",
  "reported",
];

/** Use to preview view navigation, filters, chips, and workflow status labels. */
export function ChoicesSection() {
  const [activeTab, setActiveTab] = useState("all");
  const [payExpanded, setPayExpanded] = useState(false);
  const [locationExpanded, setLocationExpanded] = useState(false);
  const [chips, setChips] = useState(["Lagos", "Full-time"]);

  function removeChip(label: string) {
    setChips((current) => current.filter((chip) => chip !== label));
  }

  return (
    <section className="grid gap-5">
      <SectionLabel index="06" label="Tabs, filters, chips and status" />
      <div className="grid gap-5">
        <div>
          <Tabs
            id="kit-views"
            label="Vacancy examples"
            tabs={[
              { id: "all", label: "All roles" },
              { id: "saved", label: "Saved" },
              { id: "nearby", label: "Nearby" },
            ]}
            active={activeTab}
            onChange={setActiveTab}
          />
          <div
            id={`kit-views-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`kit-views-tab-${activeTab}`}
            className="border border-t-0 border-border bg-surface-raised p-4 text-sm text-secondary"
          >
            {activeTab === "all"
              ? "Roles at Lagos Works Ltd and Abuja Care Network."
              : "Your selected vacancy view."}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterButton
            label="Pay"
            count={payExpanded ? 1 : undefined}
            expanded={payExpanded}
            onClick={() => setPayExpanded(!payExpanded)}
          />
          <FilterButton
            label="Location"
            expanded={locationExpanded}
            onClick={() => setLocationExpanded(!locationExpanded)}
          />
          <Chip variant="outline">Ibadan</Chip>
          <Chip variant="selected">Full-time</Chip>
          <Chip variant="stay">Accommodation</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Chip key={chip} variant="outline" onRemove={() => removeChip(chip)}>
              {chip}
            </Chip>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-secondary">
          <VerifiedMark />
          <span>Lagos Works Ltd</span>
          <span className="text-muted">Verified employer</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {statuses.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </div>
    </section>
  );
}
