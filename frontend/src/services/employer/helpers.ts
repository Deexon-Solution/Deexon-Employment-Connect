import type { ZodType } from "zod";

export type AdminDecision = "approve" | "request_changes";

export function validate<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(result.error.issues.map(({ message }) => message).join(" "));
  }
  return result.data;
}

export function requireMockModeration() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Admin decisions can only be simulated in development.");
  }
}

export async function simulationUnavailable(): Promise<never> {
  throw new Error("Simulated admin decisions are only available with demo data.");
}
