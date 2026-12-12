import type { Prisma } from "../../generated/prisma/client.js";

/** Relations loaded for a single application shown to the seeker. */
export const seekerApplicationInclude = {
  job: { include: { employer: true } },
  events: { orderBy: { createdAt: "asc" as const } },
  interview: true,
  offer: { include: { placement: true } },
} as const;

/** A seeker application with the relations needed by the detail and action responses. */
export type SeekerApplication = Prisma.ApplicationGetPayload<{
  include: typeof seekerApplicationInclude;
}>;
