import { apiFor } from "@/services/config";
import { simulationUnavailable } from "../helpers";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerProfileService } from "./types";

export type * from "./types";

const USE_API = apiFor("employer");
export const getMyEmployer: EmployerProfileService["getMyEmployer"] = USE_API
  ? http.getMyEmployer
  : mock.getMyEmployer;
export const updateEmployerProfile: EmployerProfileService["updateEmployerProfile"] = USE_API
  ? http.updateEmployerProfile
  : mock.updateEmployerProfile;
export const addEmployerDocument: EmployerProfileService["addEmployerDocument"] = USE_API
  ? http.addEmployerDocument
  : mock.addEmployerDocument;
export const removeEmployerDocument: EmployerProfileService["removeEmployerDocument"] = USE_API
  ? http.removeEmployerDocument
  : mock.removeEmployerDocument;
export const submitVerification: EmployerProfileService["submitVerification"] = USE_API
  ? http.submitVerification
  : mock.submitVerification;
export const simulateVerificationDecision: typeof mock.simulateVerificationDecision = USE_API
  ? http.simulateVerificationDecision
  : simulationUnavailable;
