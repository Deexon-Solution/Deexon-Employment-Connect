import type { AdminEmployer } from "@/types/admin";

export type EmployerAction = "approve" | "changes" | "reject" | "suspend" | "reinstate";

/** Describes one employer decision dialog. */
export type ActionConfig = {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive: boolean;
  requiresNote: boolean;
  successMessage: string;
};

/** Maps each employer action to its dialog copy. */
export const EMPLOYER_ACTION_CONFIG: Record<EmployerAction, ActionConfig> = {
  approve: {
    title: "Approve employer",
    description: "This verifies the business and accepts its verification documents.",
    confirmLabel: "Approve",
    isDestructive: false,
    requiresNote: false,
    successMessage: "Employer approved.",
  },
  changes: {
    title: "Request changes",
    description: "The employer will see your note and resubmit their business details.",
    confirmLabel: "Request changes",
    isDestructive: false,
    requiresNote: true,
    successMessage: "Changes requested.",
  },
  reject: {
    title: "Reject employer",
    description: "This rejects the business verification. The employer will see your note.",
    confirmLabel: "Reject employer",
    isDestructive: true,
    requiresNote: true,
    successMessage: "Employer rejected.",
  },
  suspend: {
    title: "Suspend employer",
    description: "Live jobs will disappear from public search while suspended.",
    confirmLabel: "Suspend",
    isDestructive: true,
    requiresNote: true,
    successMessage: "Employer suspended.",
  },
  reinstate: {
    title: "Reinstate employer",
    description: "Unexpired live jobs will return to public view.",
    confirmLabel: "Reinstate",
    isDestructive: false,
    requiresNote: true,
    successMessage: "Employer reinstated.",
  },
};

/** Returns the decisions available for an employer's current state. */
export function listAvailableActions(employer: AdminEmployer) {
  if (employer.verificationStatus === "PENDING") {
    return ["approve", "changes", "reject"] as EmployerAction[];
  }
  if (employer.verificationStatus === "VERIFIED" && employer.suspendedAt) {
    return ["reinstate"] as EmployerAction[];
  }
  if (employer.verificationStatus === "VERIFIED") {
    return ["suspend"] as EmployerAction[];
  }
  return [] as EmployerAction[];
}
