import type {
  BusinessSetupInput,
  EmployerDocument,
  EmployerDocumentInput,
  EmployerProfile,
} from "@/types";

export type EmployerProfileService = {
  getMyEmployer: () => Promise<EmployerProfile | null>;
  updateEmployerProfile: (input: BusinessSetupInput) => Promise<EmployerProfile>;
  addEmployerDocument: (meta: EmployerDocumentInput) => Promise<EmployerDocument>;
  removeEmployerDocument: (id: string) => Promise<EmployerProfile>;
  submitVerification: () => Promise<EmployerProfile>;
};
