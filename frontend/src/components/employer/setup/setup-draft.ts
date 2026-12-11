import { z } from "zod";

import { employerDocumentInputSchema } from "@/schemas/employer";
import type { BusinessSetupInput, EmployerProfile, User } from "@/types";

import { SETUP_STEPS } from "./setup-steps";

const setupDraftSchema = z.object({
  step: z.enum(SETUP_STEPS),
  fields: z.record(z.string(), z.string()),
  documents: z.object({
    selected: z.array(employerDocumentInputSchema),
    removedIds: z.array(z.string()),
  }),
});

/** Stores incomplete field text and document metadata without saving file contents. */
export type SetupDraft = z.infer<typeof setupDraftSchema>;

function getDraftKey(userId: string) {
  return `dx-connect:employer-setup:${userId}`;
}

/** Returns the account's saved progress, or no draft if storage is unavailable or invalid. */
export function readSetupDraft(userId: string) {
  try {
    const savedDraft = window.sessionStorage.getItem(getDraftKey(userId));
    return savedDraft ? setupDraftSchema.safeParse(JSON.parse(savedDraft)).data : undefined;
  } catch {
    return undefined;
  }
}

/** Keeps unfinished setup in this tab and returns whether the write succeeded. */
export function storeSetupDraft(userId: string, draft: SetupDraft) {
  try {
    window.sessionStorage.setItem(getDraftKey(userId), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

/** Discards saved progress after the service confirms submission. */
export function clearSetupDraft(userId: string) {
  try {
    window.sessionStorage.removeItem(getDraftKey(userId));
  } catch {
    // A blocked storage API must not interrupt a successful submission.
  }
}

/** Prefills setup from the saved draft, existing business, or sign-up details in that order. */
export function getSetupDefaults(
  user: User,
  profile: EmployerProfile | null,
  draft?: SetupDraft,
): BusinessSetupInput {
  return {
    businessName: profile?.businessName ?? user.pendingBusinessName ?? "",
    industry: profile?.industry ?? "",
    registrationNumber: profile?.registrationNumber ?? "",
    description: profile?.description ?? "",
    address: profile?.address ?? "",
    city: profile?.city ?? "",
    state: profile?.state ?? "",
    contactName: profile?.contactName ?? "",
    contactPhone: profile?.contactPhone ?? "",
    contactEmail: profile?.contactEmail ?? user.email,
    ...draft?.fields,
    website: profile?.website,
  };
}
