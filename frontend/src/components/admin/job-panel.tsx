"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { AdminPanel } from "@/components/admin/admin-panel";
import { JobDetailFields } from "@/components/admin/job-panel-sections";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { getAdminErrorMessage } from "@/components/admin/admin-format";
import { AdminErrorState, AdminListSkeleton } from "@/components/admin/list-states";
import { Button } from "@/components/ui";
import {
  adminKeys,
  getJobForModeration,
  invalidateAdmin,
  publishJob,
  rejectJob,
  requestJobChanges,
  takeDownJob,
} from "@/services/admin";
import type { AdminJobDetail } from "@/types/admin";

type JobAction = "publish" | "changes" | "reject" | "take-down";

/** Describes one job decision dialog. */
type JobActionConfig = {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive: boolean;
  requiresNote: boolean;
  successMessage: string;
};

/** Maps each job action to its dialog copy. */
const ACTION_CONFIG: Record<JobAction, JobActionConfig> = {
  publish: {
    title: "Publish job",
    description: "This job will go live for job seekers.",
    confirmLabel: "Publish",
    isDestructive: false,
    requiresNote: false,
    successMessage: "Job published.",
  },
  changes: {
    title: "Request changes",
    description: "The employer will see your note and can update this job.",
    confirmLabel: "Request changes",
    isDestructive: false,
    requiresNote: true,
    successMessage: "Changes requested for this job.",
  },
  reject: {
    title: "Reject job",
    description: "This closes the job without publishing it.",
    confirmLabel: "Reject job",
    isDestructive: true,
    requiresNote: true,
    successMessage: "Job rejected.",
  },
  "take-down": {
    title: "Take down job",
    description: "This removes the live job from public view.",
    confirmLabel: "Take down",
    isDestructive: true,
    requiresNote: true,
    successMessage: "Job taken down.",
  },
};

/** Returns the moderation decisions available for a job's current status. */
function listJobActions(job: AdminJobDetail) {
  if (job.moderationStatus === "LIVE") {
    return ["take-down"] as JobAction[];
  }
  if (job.moderationStatus === "PENDING_REVIEW" || job.moderationStatus === "IN_REVIEW") {
    return ["publish", "changes", "reject"] as JobAction[];
  }
  return [] as JobAction[];
}

/** Renders every submitted job field including accommodation, with decision actions. */
export function JobPanel({
  jobId,
  onClose,
  onDecided,
}: {
  jobId: string;
  onClose: () => void;
  onDecided: (message: string) => void;
}) {
  const queryClient = useQueryClient();
  const [pendingAction, setPendingAction] = useState<JobAction | null>(null);
  const detailQuery = useQuery({
    queryKey: adminKeys.jobDetail(jobId),
    queryFn: () => getJobForModeration(jobId),
  });

  const mutation = useMutation({
    mutationFn: async (note: string) => {
      if (!pendingAction) {
        return;
      }
      switch (pendingAction) {
        case "publish":
          return publishJob(jobId, note);
        case "changes":
          return requestJobChanges(jobId, note);
        case "reject":
          return rejectJob(jobId, note);
        case "take-down":
          return takeDownJob(jobId, note);
      }
    },
    onSuccess: async () => {
      if (!pendingAction) {
        return;
      }
      const message = ACTION_CONFIG[pendingAction].successMessage;
      await invalidateAdmin(queryClient, [adminKeys.jobs, adminKeys.jobDetail(jobId)]);
      onDecided(message);
      onClose();
    },
  });

  const job = detailQuery.data;
  const availableActions = job ? listJobActions(job) : [];
  const config = pendingAction ? ACTION_CONFIG[pendingAction] : null;

  return (
    <>
      <AdminPanel
        title={job?.title ?? "Job"}
        closeLabel="Close job details"
        onClose={onClose}
        footer={
          job && availableActions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {availableActions.map((action) => (
                <Button
                  key={action}
                  variant={ACTION_CONFIG[action].isDestructive ? "danger" : "outline"}
                  onClick={() => setPendingAction(action)}
                >
                  {ACTION_CONFIG[action].confirmLabel}
                </Button>
              ))}
            </div>
          ) : undefined
        }
      >
        {detailQuery.isPending && <AdminListSkeleton rowCount={3} />}
        {detailQuery.isError && (
          <AdminErrorState error={detailQuery.error} onRetry={() => void detailQuery.refetch()} />
        )}
        {job && <JobDetailFields job={job} />}
      </AdminPanel>
      {config && (
        <ConfirmActionDialog
          open
          title={config.title}
          description={config.description}
          confirmLabel={config.confirmLabel}
          isDestructive={config.isDestructive}
          requiresNote={config.requiresNote}
          isPending={mutation.isPending}
          error={mutation.isError ? getAdminErrorMessage(mutation.error) : undefined}
          onClose={() => setPendingAction(null)}
          onConfirm={(note) => mutation.mutate(note)}
        />
      )}
    </>
  );
}
