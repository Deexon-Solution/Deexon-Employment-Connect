import { apiRequest } from "@/lib/api";
import { employerDocumentSchema, employerProfileSchema } from "@/schemas/employer";
import { employerPath } from "../http";
import type { EmployerProfileService } from "./types";

export const getMyEmployer: EmployerProfileService["getMyEmployer"] = () =>
  apiRequest(employerPath("me"), undefined, employerProfileSchema.nullable());

export const updateEmployerProfile: EmployerProfileService["updateEmployerProfile"] = (input) =>
  apiRequest(
    employerPath("me"),
    { method: "PUT", body: JSON.stringify(input) },
    employerProfileSchema,
  );

export const addEmployerDocument: EmployerProfileService["addEmployerDocument"] = (meta) =>
  apiRequest(
    employerPath("me", "documents"),
    { method: "POST", body: JSON.stringify(meta) },
    employerDocumentSchema,
  );

export const removeEmployerDocument: EmployerProfileService["removeEmployerDocument"] = (id) =>
  apiRequest(employerPath("me", "documents", id), { method: "DELETE" }, employerProfileSchema);

export const submitVerification: EmployerProfileService["submitVerification"] = () =>
  apiRequest(
    employerPath("me", "verification", "submit"),
    { method: "POST" },
    employerProfileSchema,
  );
