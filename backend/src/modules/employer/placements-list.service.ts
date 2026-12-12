import type { Page } from "../../lib/pagination.js";
import { decodeCursor, encodeCursor } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { serializeApplicationForEmployer } from "../application/application.serializers.js";

export type PlacementOutput = {
  application: ReturnType<typeof serializeApplicationForEmployer>;
  confirmations: { employer: boolean; seeker: boolean };
  placement: { id: string; confirmed: boolean; confirmedAt?: string };
};

/** Lists the employer's placements with both confirmations. */
export async function listPlacements(
  userId: string,
  input: { limit: number; cursor?: string | null },
): Promise<Page<PlacementOutput>> {
  const employer = await requireEmployerForUser(userId);
  const applications = await prisma.application.findMany({
    where: {
      job: { employerId: employer.id },
      offer: { placement: {} },
    },
    include: {
      job: { include: { employer: true } },
      seeker: {
        include: {
          seekerProfile: {
            include: { skills: { include: { skill: true } } },
          },
          documents: true,
        },
      },
      events: true,
      offer: { include: { placement: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  const items = applications.map((application) => {
    const placement = application.offer!.placement!;
    const confirmed =
      placement.employerConfirmedAt !== null && placement.seekerConfirmedAt !== null;
    return {
      application: serializeApplicationForEmployer(
        application as unknown as Parameters<typeof serializeApplicationForEmployer>[0],
      ),
      confirmations: {
        employer: placement.employerConfirmedAt !== null,
        seeker: placement.seekerConfirmedAt !== null,
      },
      placement: {
        id: placement.id,
        confirmed,
        confirmedAt: placement.confirmedAt?.toISOString(),
      },
    };
  });
  const offset = decodeCursor(input.cursor);
  const page: Page<PlacementOutput> = {
    items: items.slice(offset, offset + input.limit),
    pageInfo: {
      nextCursor: offset + input.limit < items.length ? encodeCursor(offset + input.limit) : null,
      hasMore: offset + input.limit < items.length,
      total: items.length,
    },
  };
  return page;
}
