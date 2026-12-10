import { NotFoundError } from "@/lib/errors";
import { businessSetupSchema, employerDocumentInputSchema } from "@/schemas/employer";
import { wait } from "@/services/seeker/helpers";
import type { EmployerDocument, EmployerProfile } from "@/types";
import { type AdminDecision, requireMockModeration, validate } from "../helpers";
import {
  addProfile,
  myEmployer,
  profileSnapshot,
  requireEmployer,
  syncPublicEmployer,
} from "./store";
import type { EmployerProfileService } from "./types";

export const getMyEmployer: EmployerProfileService["getMyEmployer"] = async () => {
  const profile = myEmployer();
  return wait(profile ? profileSnapshot(profile) : null);
};

export const updateEmployerProfile: EmployerProfileService["updateEmployerProfile"] = async (
  input,
) => {
  const profile = myEmployer();
  const details = validate(businessSetupSchema, input);
  if (!profile) {
    return wait(profileSnapshot(addProfile(details)));
  }

  if (profile.verificationStatus === "VERIFIED" && profile.businessName !== details.businessName) {
    profile.verificationStatus = "PENDING";
    profile.verificationNote = undefined;
  }
  Object.assign(profile, details);
  syncPublicEmployer(profile);
  return wait(profileSnapshot(profile));
};

export const addEmployerDocument: EmployerProfileService["addEmployerDocument"] = async (meta) => {
  const profile = requireEmployer();
  const document: EmployerDocument = {
    ...validate(employerDocumentInputSchema, meta),
    id: `doc-${crypto.randomUUID()}`,
    uploadedAt: new Date().toISOString(),
    status: "UPLOADED",
  };
  profile.documents.push(document);
  return wait({ ...document });
};

export const removeEmployerDocument: EmployerProfileService["removeEmployerDocument"] = async (
  id,
) => {
  const profile = requireEmployer();
  const index = profile.documents.findIndex((item) => item.id === id);
  if (index < 0) {
    throw new NotFoundError("Verification document not found.");
  }
  profile.documents.splice(index, 1);
  return wait(profileSnapshot(profile));
};

export const submitVerification: EmployerProfileService["submitVerification"] = async () => {
  const profile = requireEmployer();
  if (
    profile.verificationStatus !== "NOT_SUBMITTED" &&
    profile.verificationStatus !== "CHANGES_REQUESTED"
  ) {
    throw new Error("This business can't be submitted for verification in its current state.");
  }
  validate(businessSetupSchema, profile);
  if (!profile.documents.some((document) => document.status !== "REJECTED")) {
    throw new Error("Add at least one verification document.");
  }
  profile.verificationStatus = "PENDING";
  profile.verificationNote = undefined;
  syncPublicEmployer(profile);
  return wait(profileSnapshot(profile));
};

export async function simulateVerificationDecision(
  decision: AdminDecision,
  note?: string,
): Promise<EmployerProfile> {
  requireMockModeration();
  const profile = requireEmployer();
  if (profile.verificationStatus !== "PENDING") {
    throw new Error("Only a business awaiting verification can be reviewed.");
  }
  if (decision === "approve") {
    profile.verificationStatus = "VERIFIED";
    profile.verificationNote = undefined;
    for (const document of profile.documents) {
      if (document.status === "UPLOADED") {
        document.status = "ACCEPTED";
      }
    }
  } else {
    profile.verificationStatus = "CHANGES_REQUESTED";
    profile.verificationNote =
      note?.trim() || "Check your business details and verification documents.";
  }
  syncPublicEmployer(profile);
  return wait(profileSnapshot(profile));
}
