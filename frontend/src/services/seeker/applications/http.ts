import { apiRequest } from "@/lib/api";
import { applicationPageSchema, applicationResponseSchema } from "@/schemas/contracts";
import type { Application } from "@/types";
import type { ApplicationService } from "./types";

export const apply: ApplicationService["apply"] = async (vacancyId) =>
  apiRequest(
    "/v1/applications",
    {
      method: "POST",
      body: JSON.stringify({ vacancyId }),
    },
    applicationResponseSchema,
  );

export const withdraw: ApplicationService["withdraw"] = async (applicationId) =>
  apiRequest(
    `/v1/me/applications/${encodeURIComponent(applicationId)}/withdraw`,
    {
      method: "POST",
    },
    applicationResponseSchema,
  );

export const listApplications: ApplicationService["listApplications"] = async () => {
  const data = await apiRequest("/v1/me/applications?limit=100", undefined, applicationPageSchema);
  return data.items;
};

export const getApplication: ApplicationService["getApplication"] = async (id) =>
  apiRequest(`/v1/me/applications/${encodeURIComponent(id)}`, undefined, applicationResponseSchema);

export const acceptOffer: ApplicationService["acceptOffer"] = async (id) =>
  apiRequest(
    `/v1/me/applications/${encodeURIComponent(id)}/offer/accept`,
    {
      method: "POST",
    },
    applicationResponseSchema,
  );

export const declineOffer: ApplicationService["declineOffer"] = async (id) =>
  apiRequest(
    `/v1/me/applications/${encodeURIComponent(id)}/offer/decline`,
    {
      method: "POST",
    },
    applicationResponseSchema,
  );

export const confirmPlacement: ApplicationService["confirmPlacement"] = async (id) =>
  apiRequest(
    `/v1/me/applications/${encodeURIComponent(id)}/placement/confirm`,
    {
      method: "POST",
    },
    applicationResponseSchema,
  );

export const getApplicationStatusLabel: ApplicationService["getApplicationStatusLabel"] = (
  status,
) => status.replaceAll("_", " ");

export type { Application };
