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

/** Writes a YYYY-MM month as "Oct 2018". */
export function formatMonth(value: string): string {
  if (!/^\d{4}-\d{2}$/.test(value)) {
    return "";
  }
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-NG", { month: "short", year: "numeric" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

/** Writes the period of an entry, such as "Oct 2018 – Sep 2022" or "Oct 2018 – Present". */
export function formatPeriod(entry: Pick<EducationEntry, "startMonth" | "endMonth" | "isCurrent">) {
  const end = entry.isCurrent ? "Present" : formatMonth(entry.endMonth);
  return `${formatMonth(entry.startMonth)} – ${end}`;
}
