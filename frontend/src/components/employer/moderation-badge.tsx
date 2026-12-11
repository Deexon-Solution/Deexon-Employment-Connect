import { StatusBadge } from "@/components/ui";
import type { ModerationStatus } from "@/types";

const MODERATION_BADGES = {
  DRAFT: { status: "Draft", tone: "outline" },
  PENDING_REVIEW: { status: "In review", tone: "outline" },
  CHANGES_REQUESTED: { status: "Changes requested", tone: "gold" },
  LIVE: { status: "Live", tone: "success" },
  CLOSED: { status: "Closed", tone: "neutral" },
} as const satisfies Record<ModerationStatus, Parameters<typeof StatusBadge>[0]>;

type ModerationBadgeProps = {
  /** Uses the employer moderation status instead of the public vacancy status. */
  status: ModerationStatus;
};

/** Keeps moderation wording and tones consistent wherever an employer sees a job. */
export function ModerationBadge({ status }: ModerationBadgeProps) {
  return <StatusBadge {...MODERATION_BADGES[status]} />;
}
