import { apiRequest } from "@/lib/api";
import { educationEntrySchema } from "@/schemas/contracts";
import type { EducationEntry } from "@/types";
import { z } from "zod";

/** What the seeker fills in for one entry; documents are uploaded separately. */
export type EducationInput = Omit<EducationEntry, "id" | "documents">;

const listSchema = z.object({ items: z.array(educationEntrySchema) });

/** Loads the signed-in seeker's education history, most recent first. */
export async function listEducation(): Promise<EducationEntry[]> {
  const data = await apiRequest("/v1/me/education", undefined, listSchema);
  return data.items;
}

/** Adds one education entry. */
export async function addEducation(input: EducationInput): Promise<EducationEntry> {
  return apiRequest(
    "/v1/me/education",
    { method: "POST", body: JSON.stringify(input) },
    educationEntrySchema,
  );
}

/** Replaces one education entry. */
export async function updateEducation(id: string, input: EducationInput): Promise<EducationEntry> {
  return apiRequest(
    `/v1/me/education/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
    educationEntrySchema,
  );
}

/** Deletes one entry and its supporting documents. */
export async function removeEducation(id: string): Promise<void> {
  await apiRequest(`/v1/me/education/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export { formatMonth, formatPeriod } from "@/lib/history-period";
