"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button, Modal, Toast } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { parsePayTerms } from "@/lib/pay";
import { canTransition } from "@/lib/status-transitions";
import { acceptOffer, declineOffer } from "@/services/seeker";
import type { Application } from "@/types";

type OfferAction = { id: string; action: "accept" | "decline" };

export function OfferCard({ application }: { application: Application }) {
  const [declineOpen, setDeclineOpen] = useState(false);
  const [success, setSuccess] = useState("");
  const queryClient = useQueryClient();
  const offer = application.offer;
  const mutation = useMutation({
    mutationFn: ({ id, action }: OfferAction) =>
      action === "accept" ? acceptOffer(id) : declineOffer(id),
    onSuccess: async (_result, variables) => {
      setSuccess(
        variables.action === "accept"
          ? "Offer accepted. Waiting for employer confirmation."
          : "Offer declined.",
      );
      setDeclineOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
        queryClient.invalidateQueries({ queryKey: ["application", variables.id] }),
      ]);
    },
  });

  if (!offer) {
    return null;
  }

  const pay = parsePayTerms(offer.salaryTerms);

  const canAccept =
    application.status === "OFFER" && canTransition(application.status, "PLACEMENT");
  const canDecline =
    application.status === "OFFER" && canTransition(application.status, "OFFER_DECLINED");

  return (
    <>
      <div className="grid grid-cols-2 overflow-hidden rounded-[20px] border border-border/70 bg-white">
        <Term label="Role" value={offer.role} />
        <Term
          label="Salary terms"
          value={`${pay.amount} / ${pay.period}${pay.note ? ` · ${pay.note}` : ""}`}
        />
        <Term label="Start date" value={formatDate(offer.startDate)} />
        <Term label="Accommodation" value={offer.accommodationTerms} />
      </div>
      <p className="text-sm text-secondary">
        DX Connect records these terms. It does not handle payments.
      </p>
      {(canAccept || canDecline) && (
        <div className="flex flex-wrap gap-3">
          {canAccept && (
            <Button
              type="button"
              loading={mutation.isPending && mutation.variables?.action === "accept"}
              onClick={() => mutation.mutate({ id: application.id, action: "accept" })}
            >
              ACCEPT OFFER
            </Button>
          )}
          {canDecline && (
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setDeclineOpen(true)}
            >
              DECLINE
            </Button>
          )}
        </div>
      )}
      {mutation.isError && (
        <Toast
          tone="error"
          message={
            mutation.error instanceof Error ? mutation.error.message : "Unable to update offer."
          }
        />
      )}
      <Toast message={success} onDismiss={() => setSuccess("")} />
      <Modal
        open={declineOpen}
        title="Decline this offer?"
        onClose={() => setDeclineOpen(false)}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setDeclineOpen(false)}>
              KEEP OFFER
            </Button>
            <Button
              type="button"
              variant="danger-solid"
              loading={mutation.isPending && mutation.variables?.action === "decline"}
              onClick={() => mutation.mutate({ id: application.id, action: "decline" })}
            >
              DECLINE OFFER
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm text-secondary">The employer will be told.</p>
      </Modal>
    </>
  );
}

function Term({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-b border-r border-border p-3">
      <p className="m-0 text-[11px] font-bold tracking-[.12em] text-secondary">{label}</p>
      <p className="mt-1 mb-0 break-words text-sm font-semibold">{value}</p>
    </div>
  );
}
