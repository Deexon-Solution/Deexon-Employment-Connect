import { apiRequest } from "@/lib/api";
import { employerDocumentSchema, employerProfileSchema } from "@/schemas/employer";
import { employerPath } from "../http";
import type { EmployerProfileService } from "./types";
import type { EmployerProfile } from "@/types";

export const getMyEmployer: EmployerProfileService["getMyEmployer"] = () =>
  apiRequest(employerPath("me"), undefined, employerProfileSchema.nullable());

export const updateEmployerProfile: EmployerProfileService["updateEmployerProfile"] = (input) =>
  apiRequest(
    employerPath("me"),
    { method: "PUT", body: JSON.stringify(input) },
    employerProfileSchema,
  );

export const addEmployerDocument: EmployerProfileService["addEmployerDocument"] = (meta) =>
  apiRequest(
    employerPath("me", "documents"),
    { method: "POST", body: JSON.stringify(meta) },
    employerDocumentSchema,
  );

export const removeEmployerDocument: EmployerProfileService["removeEmployerDocument"] = (id) =>
  apiRequest(employerPath("me", "documents", id), { method: "DELETE" }, employerProfileSchema);

export const submitVerification: EmployerProfileService["submitVerification"] = () =>
  apiRequest(
    employerPath("me", "verification", "submit"),
    { method: "POST" },
    employerProfileSchema,
  );

/**
 * Simulates an admin verification decision against the dev-only endpoint.
 * Development only: throws in production builds.
 *
 * @param decision - "approve" verifies the business, "request_changes" sends it back.
 * @param note - optional moderation note, required in spirit for changes requested.
 * @returns the updated employer profile.
 * @throws when there is no employer profile or in production builds.
 */
export async function simulateVerificationDecision(
  decision: "approve" | "request_changes",
  note?: string,
): Promise<EmployerProfile> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Simulated verification decisions are only available in development.");
  }
  const employer = await apiRequest(
    employerPath("me"),
    undefined,
    employerProfileSchema.nullable(),
  );
  const id = employer?.id;
  if (!id) {
    throw new Error("No employer profile to simulate a decision for.");
  }
  const status = decision === "approve" ? "VERIFIED" : "CHANGES_REQUESTED";
  return apiRequest(
    `/v1/dev/employers/${encodeURIComponent(id)}/verification`,
    {
      method: "POST",
      body: JSON.stringify({ status, note }),
    },
    employerProfileSchema,
  );
}
