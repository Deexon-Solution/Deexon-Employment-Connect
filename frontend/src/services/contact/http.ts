import { apiRequest } from "@/lib/api";
import { contactResponseSchema } from "@/schemas/contracts";
import type { ContactService } from "./types";

export const sendContactMessage: ContactService["sendContactMessage"] = async (input) =>
  apiRequest("/v1/contact", { method: "POST", body: JSON.stringify(input) }, contactResponseSchema);
