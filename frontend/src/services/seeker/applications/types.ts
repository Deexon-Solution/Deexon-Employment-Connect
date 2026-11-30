import type { Application, ApplicationStatus } from "@/types";

export type ApplicationService = {
  apply: (vacancyId: string) => Promise<Application>;
  withdraw: (applicationId: string) => Promise<Application>;
  listApplications: () => Promise<Application[]>;
  getApplication: (id: string) => Promise<Application>;
  acceptOffer: (id: string) => Promise<Application>;
  declineOffer: (id: string) => Promise<Application>;
  confirmPlacement: (id: string) => Promise<Application>;
  getApplicationStatusLabel: (status: ApplicationStatus) => string;
};
