"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button, ButtonLink, Note } from "@/components/ui";
import { USE_MOCKS } from "@/services/config";
import { simulateVerificationDecision } from "@/services/employer/profile";
import { employerKeys } from "@/services/employer/query-keys";
import type { EmployerVerificationStatus } from "@/types";

import { EMPLOYER_ROUTES } from "./employer-routes";

const CAN_SIMULATE = process.env.NODE_ENV === "development" && USE_MOCKS;

type VerificationMessage = {
  /** States why the business is not yet verified. */
  heading: string;
  /** Supplies an explanation when no administrator note is available. */
  explanation: string;
  /** Points the employer to the next action when appropriate. */
  action?: { href: string; label: string; variant: "primary" | "ghost" };
};

const MESSAGES: Record<Exclude<EmployerVerificationStatus, "VERIFIED">, VerificationMessage> = {
  NOT_SUBMITTED: {
    heading: "Verify your business.",
    explanation: "You can prepare job drafts now and submit them for review after verification.",
    action: { href: EMPLOYER_ROUTES.setup, label: "Set up your business", variant: "primary" },
  },
  PENDING: {
    heading: "We're checking your business.",
    explanation: "You can prepare job drafts now; they go live after approval.",
  },
  CHANGES_REQUESTED: {
    heading: "We need a few changes.",
    explanation: "Review your details and documents before resubmitting.",
    action: { href: EMPLOYER_ROUTES.setup, label: "Update details", variant: "primary" },
  },
  REJECTED: {
    heading: "We couldn't verify this business.",
    explanation: "Contact our team for help with next steps.",
    action: { href: "/contact", label: "Contact support", variant: "ghost" },
  },
};

type VerificationBannerProps = {
  /** Selects the review message and determines whether an action is available. */
  status: EmployerVerificationStatus;
  /** Explains a requested change or rejection in the administrator's words. */
  note?: string;
  /** Associates a demo review result with the current account's cached profile. */
  userId: string;
};

/** Explains verification and its effect on publishing jobs without changing the shared kit. */
export function VerificationBanner({ status, note, userId }: VerificationBannerProps) {
  if (status === "VERIFIED") {
    return null;
  }

  const { heading, explanation, action } = MESSAGES[status];
  const canDisplayNote = status === "CHANGES_REQUESTED" || status === "REJECTED";

  return (
    <Note>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <strong>{heading}</strong> {canDisplayNote && note ? note : explanation}
        </p>
        {action && (
          <ButtonLink href={action.href} variant={action.variant}>
            {action.label}
          </ButtonLink>
        )}
        {CAN_SIMULATE && status === "PENDING" && <DemoApproval userId={userId} />}
      </div>
    </Note>
  );
}

type DemoApprovalProps = {
  /** Refreshes only the account being reviewed in the local demo. */
  userId: string;
};

/** Stands in for the admin team only when running the development demo. */
function DemoApproval({ userId }: DemoApprovalProps) {
  const queryClient = useQueryClient();
  const keys = employerKeys.forUser(userId);
  const { isPending, isError, mutate } = useMutation({
    mutationFn: () => simulateVerificationDecision("approve"),
    onSuccess: async (profile) => {
      await queryClient.cancelQueries({ queryKey: keys.me });
      queryClient.setQueryData(keys.me, profile);
      void queryClient.invalidateQueries({ queryKey: keys.dashboard });
    },
  });

  return (
    <div className="grid justify-items-start">
      <div className="flex flex-wrap items-center gap-x-2">
        <span className="label-caps border border-border px-2 py-1 text-[10px]">Dev only</span>
        <Button type="button" variant="ghost" loading={isPending} onClick={() => mutate()}>
          Simulate admin approval
        </Button>
      </div>
      {isError && (
        <p role="alert" className="text-danger">
          Could not apply the demo approval. Try again.
        </p>
      )}
    </div>
  );
}
