import { wait } from "@/services/seeker/helpers";
import type { ContactService } from "./types";

export const sendContactMessage: ContactService["sendContactMessage"] = async () => {
  return wait({ ok: true });
};
