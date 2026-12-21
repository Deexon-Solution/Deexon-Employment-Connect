"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { AdminPanel } from "@/components/admin/admin-panel";
import {
  EMPLOYER_ACTION_CONFIG,
  listAvailableActions,
  type EmployerAction,
} from "@/components/admin/employer-actions";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { DocumentRejectionList } from "@/components/admin/document-rejection-list";
import {
  EmployerDocuments,
  EmployerHistory,
  EmployerSummaryFields,
} from "@/components/admin/employer-panel-sections";
import { getAdminErrorMessage } from "@/components/admin/admin-format";
import { AdminErrorState, AdminListSkeleton } from "@/components/admin/list-states";
import { Button } from "@/components/ui";
import {
  adminKeys,
  approveEmployer,
  getEmployerForVerification,
  invalidateAdmin,
  reinstateEmployer,
  rejectEmployer,
  requestEmployerChanges,
  suspendEmployer,
} from "@/services/admin";
import type { DocumentRejection } from "@/types/admin";

/** Renders employer detail, documents, history and every available decision action. */
export function EmployerPanel({
  employerId,
  onClose,
  onDecided,
}: {
  employerId: string;
  onClose: () => void;
  onDecided: (message: string) => void;
}) {
  const queryClient = useQueryClient();
  const [pendingAction, setPendingAction] = useState<EmployerAction | null>(null);
  const [rejections, setRejections] = useState<DocumentRejection[]>([]);
  const [localError, setLocalError] = useState("");
  const detailQuery = useQuery({
    queryKey: adminKeys.employerDetail(employerId),
    queryFn: () => getEmployerForVerification(employerId),
  });

  const mutation = useMutation({
    mutationFn: async (note: string) => {
      if (!pendingAction) {
        return;
      }
      switch (pendingAction) {
        case "approve":
          return approveEmployer(employerId, note);
        case "changes":
          return requestEmployerChanges({
            employerId,
            note,
            documentRejections: rejections.length ? rejections : undefined,
          });
        case "reject":
          return rejectEmployer(employerId, note);
        case "suspend":
          return suspendEmployer(employerId, note);
        case "reinstate":
          return reinstateEmployer(employerId, note);
      }
    },
    onSuccess: async () => {
      if (!pendingAction) {
        return;
      }
      const message = EMPLOYER_ACTION_CONFIG[pendingAction].successMessage;
      await invalidateAdmin(queryClient, [
        adminKeys.employers(detailQuery.data?.employer.verificationStatus ?? "PENDING"),
        adminKeys.employers("PENDING"),
        adminKeys.employers("VERIFIED"),
        adminKeys.employerDetail(employerId),
        adminKeys.jobs,
      ]);
      onDecided(message);
      onClose();
    },
  });

  /** Validates document rejection reasons before running the pending decision. */
  function handleConfirm(note: string) {
    setLocalError("");
    if (pendingAction === "changes" && rejections.some((entry) => entry.reason.trim() === "")) {
      setLocalError("Enter a reason for every rejected document.");
      return;
    }
    mutation.mutate(note);
  }

  /** Opens one decision dialog with a clean rejection list. */
  function handleStartAction(action: EmployerAction) {
    setRejections([]);
    setLocalError("");
    setPendingAction(action);
  }

  const detail = detailQuery.data;
  const employer = detail?.employer;
  const availableActions = employer ? listAvailableActions(employer) : [];
  const config = pendingAction ? EMPLOYER_ACTION_CONFIG[pendingAction] : null;

  return (
    <>
      <AdminPanel
        title={employer?.name ?? "Employer"}
        closeLabel="Close employer details"
        onClose={onClose}
        footer={
          employer && availableActions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {availableActions.map((action) => (
                <Button
                  key={action}
                  variant={EMPLOYER_ACTION_CONFIG[action].isDestructive ? "danger" : "outline"}
                  onClick={() => handleStartAction(action)}
                >
                  {EMPLOYER_ACTION_CONFIG[action].confirmLabel}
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
        {detail && (
          <div className="grid gap-6">
            <EmployerSummaryFields detail={detail} />
            <EmployerDocuments detail={detail} />
            <EmployerHistory detail={detail} />
          </div>
        )}
      </AdminPanel>
      {config && pendingAction && (
        <ConfirmActionDialog
          open
          title={config.title}
          description={config.description}
          confirmLabel={config.confirmLabel}
          isDestructive={config.isDestructive}
          requiresNote={config.requiresNote}
          isPending={mutation.isPending}
          error={
            localError || (mutation.isError ? getAdminErrorMessage(mutation.error) : undefined)
          }
          onClose={() => setPendingAction(null)}
          onConfirm={handleConfirm}
        >
          {pendingAction === "changes" && detail && (
            <DocumentRejectionList
              documents={detail.documents}
              rejections={rejections}
              onChange={setRejections}
            />
          )}
        </ConfirmActionDialog>
      )}
    </>
  );
}
