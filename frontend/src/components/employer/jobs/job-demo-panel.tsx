"use client";

import { Button } from "@/components/ui";

type JobDemoPanelProps = {
  /** Shows progress while the demo approval runs. */
  isApproving: boolean;
  /** Shows progress while demo changes are requested. */
  isRequestingChanges: boolean;
  /** Applies the demo approval for this job. */
  onApprove: () => void;
  /** Applies the demo changes-requested outcome. */
  onRequestChanges: () => void;
};

/** Offers development-only controls that simulate an admin decision. */
export function JobDemoPanel({
  isApproving,
  isRequestingChanges,
  onApprove,
  onRequestChanges,
}: JobDemoPanelProps) {
  return (
    <div className="grid gap-3 border border-dashed border-muted p-4">
      <p className="flex flex-wrap items-center gap-2">
        <span className="label-caps border border-border px-2 py-1 text-[10px]">DEV ONLY</span>
        <span className="text-sm text-secondary">Demo moderation controls</span>
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          loading={isApproving}
          disabled={isRequestingChanges}
          onClick={onApprove}
        >
          Simulate admin approval
        </Button>
        <Button
          type="button"
          variant="outline"
          loading={isRequestingChanges}
          disabled={isApproving}
          onClick={onRequestChanges}
        >
          Simulate changes requested
        </Button>
      </div>
    </div>
  );
}
