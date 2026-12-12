import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ContactService } from "./types";

export type * from "./types";

export const sendContactMessage: ContactService["sendContactMessage"] = apiFor("contact")
  ? http.sendContactMessage
  : mock.sendContactMessage;
