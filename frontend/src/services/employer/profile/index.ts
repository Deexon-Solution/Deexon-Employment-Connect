import { USE_MOCKS } from "@/services/config";
import { simulationUnavailable } from "../helpers";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerProfileService } from "./types";

export type * from "./types";

export const getMyEmployer: EmployerProfileService["getMyEmployer"] = USE_MOCKS
  ? mock.getMyEmployer
  : http.getMyEmployer;
export const updateEmployerProfile: EmployerProfileService["updateEmployerProfile"] = USE_MOCKS
  ? mock.updateEmployerProfile
  : http.updateEmployerProfile;
export const addEmployerDocument: EmployerProfileService["addEmployerDocument"] = USE_MOCKS
  ? mock.addEmployerDocument
  : http.addEmployerDocument;
export const removeEmployerDocument: EmployerProfileService["removeEmployerDocument"] = USE_MOCKS
  ? mock.removeEmployerDocument
  : http.removeEmployerDocument;
export const submitVerification: EmployerProfileService["submitVerification"] = USE_MOCKS
  ? mock.submitVerification
  : http.submitVerification;
export const simulateVerificationDecision: typeof mock.simulateVerificationDecision = USE_MOCKS
  ? mock.simulateVerificationDecision
  : simulationUnavailable;
