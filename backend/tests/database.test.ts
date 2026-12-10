import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it } from "vitest";

import { prisma } from "../src/lib/prisma.js";

const userIds: string[] = [];
const categoryIds: string[] = [];

afterEach(async () => {
  for (const id of userIds.splice(0)) {
    await prisma.employer.deleteMany({ where: { ownerUserId: id } });
    await prisma.user.deleteMany({ where: { id } });
  }
  for (const id of categoryIds.splice(0)) {
    await prisma.category.deleteMany({ where: { id } });
  }
});

describe("database schema", () => {
  it("stores jobs, accommodation and applications with cascading relations", async () => {
    const suffix = randomUUID();
    const owner = await prisma.user.create({
      data: {
        id: `usr-test-${suffix}`,
        email: `owner-${suffix}@example.com`,
        passwordHash: "not-a-real-hash",
        activeRole: "EMPLOYER",
        roles: { create: [{ role: "EMPLOYER" }] },
      },
    });
    userIds.push(owner.id);

    const employer = await prisma.employer.create({
      data: {
        slug: `emp-${suffix}`,
        ownerUserId: owner.id,
        name: "Test Employer",
        verificationStatus: "VERIFIED",
      },
    });

    const category = await prisma.category.create({
      data: { name: `Category ${suffix}`, slug: `cat-${suffix}` },
    });
    categoryIds.push(category.id);

    const job = await prisma.job.create({
      data: {
        employerId: employer.id,
        slug: `job-${suffix}`,
        title: "Test Job",
        categoryId: category.id,
        jobType: "FULL_TIME",
        location: "Lagos",
        description: "A job created by the schema test.",
        salaryTerms: "₦100,000 monthly agreed terms",
        postedDate: new Date(),
        closingDate: new Date(Date.now() + 86_400_000),
        status: "LIVE",
        accommodation: {
          create: {
            provided: true,
            sharing: "SHARED",
            cost: "FREE",
            distance: "ON_SITE",
          },
        },
      },
    });

    const seeker = await prisma.user.create({
      data: {
        id: `usr-seeker-${suffix}`,
        email: `seeker-${suffix}@example.com`,
        passwordHash: "not-a-real-hash",
        activeRole: "SEEKER",
      },
    });
    userIds.push(seeker.id);

    const application = await prisma.application.create({
      data: {
        jobId: job.id,
        seekerId: seeker.id,
        status: "SUBMITTED",
        events: { create: [{ toStatus: "SUBMITTED", actorUserId: seeker.id }] },
      },
      include: {
        events: true,
        job: { include: { accommodation: true, employer: true } },
      },
    });

    expect(application.job.employer.id).toBe(employer.id);
    expect(application.job.accommodation?.provided).toBe(true);
    expect(application.events).toHaveLength(1);

    await expect(
      prisma.application.findFirst({ where: { jobId: job.id, seekerId: seeker.id } }),
    ).resolves.toMatchObject({ status: "SUBMITTED" });

    await prisma.job.delete({ where: { id: job.id } });

    await expect(
      prisma.application.findUnique({ where: { id: application.id } }),
    ).resolves.toBeNull();
    await expect(
      prisma.applicationStatusEvent.count({ where: { applicationId: application.id } }),
    ).resolves.toBe(0);
  });
});
