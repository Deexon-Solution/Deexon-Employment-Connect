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

  it("enforces one application and one review per side for a placement", async () => {
    const suffix = randomUUID();
    const owner = await prisma.user.create({
      data: {
        id: `usr-owner-${suffix}`,
        email: `owner-unique-${suffix}@example.com`,
        passwordHash: "not-a-real-hash",
        activeRole: "EMPLOYER",
        roles: { create: [{ role: "EMPLOYER" }] },
      },
    });
    const employer = await prisma.employer.create({
      data: {
        slug: `emp-unique-${suffix}`,
        ownerUserId: owner.id,
        name: "Unique Employer",
        verificationStatus: "VERIFIED",
      },
    });
    const category = await prisma.category.create({
      data: { name: `Unique Category ${suffix}`, slug: `cat-unique-${suffix}` },
    });
    const job = await prisma.job.create({
      data: {
        employerId: employer.id,
        slug: `job-unique-${suffix}`,
        title: "Unique Job",
        categoryId: category.id,
        jobType: "FULL_TIME",
        location: "Lagos",
        description: "A job created by the uniqueness test.",
        salaryTerms: "₦100,000 monthly agreed terms",
        postedDate: new Date(),
        closingDate: new Date(Date.now() + 86_400_000),
        status: "LIVE",
      },
    });
    const seeker = await prisma.user.create({
      data: {
        id: `usr-seeker-unique-${suffix}`,
        email: `seeker-unique-${suffix}@example.com`,
        passwordHash: "not-a-real-hash",
        activeRole: "SEEKER",
      },
    });
    const application = await prisma.application.create({
      data: { jobId: job.id, seekerId: seeker.id, status: "SUBMITTED" },
    });

    await expect(
      prisma.application.create({
        data: { jobId: job.id, seekerId: seeker.id, status: "SUBMITTED" },
      }),
    ).rejects.toThrow();

    const offer = await prisma.offer.create({
      data: {
        applicationId: application.id,
        role: "Unique Job",
        salaryTerms: "₦100,000 monthly agreed terms",
        startDate: new Date(),
        accommodationTermsText: "Shared accommodation provided free on site.",
        status: "ACCEPTED",
      },
    });
    const placement = await prisma.placement.create({ data: { offerId: offer.id } });
    const review = {
      placementId: placement.id,
      reviewerId: seeker.id,
      employerId: employer.id,
      authorSide: "SEEKER" as const,
      rating: 5,
      comment: "A clear and fair placement.",
    };

    await prisma.review.create({ data: review });
    await expect(prisma.review.create({ data: review })).rejects.toThrow();
  });
});
