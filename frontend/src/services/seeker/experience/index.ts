import { apiRequest } from "@/lib/api";
import { experienceEntrySchema } from "@/schemas/contracts";
import type { ExperienceEntry } from "@/types";
import { z } from "zod";

/** What the seeker fills in for one entry; documents are uploaded separately. */
export type ExperienceInput = Omit<ExperienceEntry, "id" | "documents">;

const listSchema = z.object({ items: z.array(experienceEntrySchema) });

/** Loads the signed-in seeker's experience history, most recent first. */
export async function listExperience(): Promise<ExperienceEntry[]> {
  const data = await apiRequest("/v1/me/experience", undefined, listSchema);
  return data.items;
}

/** Adds one experience entry. */
export async function addExperience(input: ExperienceInput): Promise<ExperienceEntry> {
  return apiRequest(
    "/v1/me/experience",
    { method: "POST", body: JSON.stringify(input) },
    experienceEntrySchema,
  );
}

/** Replaces one experience entry. */
export async function updateExperience(
  id: string,
  input: ExperienceInput,
): Promise<ExperienceEntry> {
  return apiRequest(
    `/v1/me/experience/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
    experienceEntrySchema,
  );
}

/** Deletes one entry and its supporting files. */
export async function removeExperience(id: string): Promise<void> {
  await apiRequest(`/v1/me/experience/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export { formatMonth, formatPeriod } from "@/lib/history-period";
