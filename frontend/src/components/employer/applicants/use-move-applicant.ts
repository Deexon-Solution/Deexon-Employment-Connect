"use client";

import { useMutation } from "@tanstack/react-query";

import { moveApplication } from "@/services/employer/applicants";
import type { ApplicationStatus } from "@/types";

/** Describes a generic application move and its optional private note. */
export type MoveApplicantInput = { to: ApplicationStatus; note?: string };

/** Moves one application to a status allowed by the canonical transition rules. */
export function useMoveApplicant(applicationId: string) {
  return useMutation({
    mutationFn: ({ to, note }: MoveApplicantInput) => moveApplication(applicationId, to, note),
  });
}
