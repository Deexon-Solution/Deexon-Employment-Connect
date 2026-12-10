import type { ZodType } from "zod";

import { apiRequest } from "@/lib/api";
import { pageSchema } from "@/schemas/contracts";

export function employerPath(...segments: string[]) {
  return `/v1/employer/${segments.map(encodeURIComponent).join("/")}`;
}

export async function getEmployerPage<T>(
  path: string,
  schema: ZodType<T>,
  filters: Record<string, string | undefined> = {},
) {
  const params = new URLSearchParams({ limit: "100" });
  for (const [name, value] of Object.entries(filters)) {
    if (value) {
      params.set(name, value);
    }
  }
  const response = await apiRequest(`${path}?${params}`, undefined, pageSchema(schema));
  return response.items;
}
