import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { PASSWORD, type Agent } from "./helpers.js";
import { signUp } from "./sign-up.js";

async function registerSeeker(email = "review-seeker@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Review Seeker",
    email,
    password: PASSWORD,
  });
  return agent;
}

async function registerEmployer(email = "review-employer@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register", {
    role: "employer",
    businessName: "Care Co",
    email,
    password: PASSWORD,
  });
  return agent;
}

async function createVerifiedEmployerWithVacancy(agent: Agent) {
  await agent.put("/v1/employer/me").send({
    businessName: "Care Co",
    registrationNumber: "RC-1",
    industry: "Healthcare",
    description: "Caring.",
    address: "1 Street",
    city: "Lagos",
    state: "Lagos",
    contactName: "Ada",
    contactPhone: "08012345678",
    contactEmail: "hello@care.example",
    website: "https://care.example",
  });
  await agent.post("/v1/employer/me/documents").send({
    name: "CAC.pdf",
    kind: "CAC_CERTIFICATE",
    size: 1024,
  });
  await agent.post("/v1/employer/me/verification/submit").expect(200);
  const profile = await agent.get("/v1/employer/me").expect(200);
  await agent
    .post(`/v1/dev/employers/${profile.body.id}/verification`)
    .send({ status: "VERIFIED" })
    .expect(200);

  const vacancy = await agent
    .post("/v1/employer/vacancies")
    .send({
      title: "Care Assistant",
      category: "Healthcare",
      description: "Caring for residents.",
      location: "Lagos",
      jobType: "Full-time",
      requirements: ["Kindness"],
      skills: ["Care"],
      salaryTerms: "NGN 40,000 weekly",
      closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      accommodation: {
        provided: true,
        sharing: "shared",
        cost: "free",
        distance: "on_site",
        meals: true,
        utilities: true,
        transport: false,
      },
    })
    .expect(201);
  await agent.post(`/v1/employer/vacancies/${vacancy.body.id}/submit`).expect(200);
  await agent
    .post(`/v1/dev/vacancies/${vacancy.body.id}/moderation`)
    .send({ status: "LIVE" })
    .expect(200);
  return { vacancyId: vacancy.body.id };
}

async function ensureCategory() {
  await prisma.category.create({ data: { id: "cat-1", name: "Healthcare", slug: "healthcare" } });
}

async function makeConfirmedPlacement(seekerId: string, jobId: string, _employerId: string) {
  const now = new Date();
  const application = await prisma.application.create({
    data: {
      id: "app-review",
      jobId,
      seekerId,
      status: "PLACEMENT",
    },
  });
  const offer = await prisma.offer.create({
    data: {
      id: "offer-review",
      applicationId: application.id,
      role: "Care Assistant",
      salaryTerms: "NGN 40,000 weekly",
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      accommodationTermsText: "Room provided",
      status: "ACCEPTED",
    },
  });
  return prisma.placement.create({
    data: {
      id: "placement-review",
      offerId: offer.id,
      employerConfirmedAt: now,
      seekerConfirmedAt: now,
      confirmedAt: now,
    },
  });
}

describe("seeker reviews employer", () => {
  it("lists no reviewable placements when none confirmed", async () => {
    const seeker = await registerSeeker();
    await seeker.get("/v1/me").expect(200);
    const res = await seeker.get("/v1/me/reviews/reviewable-placements").expect(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.items).toHaveLength(0);
  });

  it("creates a review after a confirmed placement", async () => {
    const seeker = await registerSeeker("seeker-create@example.com");
    const seekerSession = await seeker.get("/v1/me").expect(200);
    const seekerId = seekerSession.body.user.id;

    const employer = await registerEmployer("employer-create@example.com");
    const { vacancyId } = await createVerifiedEmployerWithVacancy(employer);
    const employerSession = await employer.get("/v1/employer/me").expect(200);
    const employerId = employerSession.body.id;

    const job = await prisma.job.findUnique({ where: { id: vacancyId } });
    await makeConfirmedPlacement(seekerId, job!.id, employerId);

    const reviewable = await seeker.get("/v1/me/reviews/reviewable-placements").expect(200);
    expect(reviewable.body.items).toHaveLength(1);
    expect(reviewable.body.items[0].employerId).toBe(employerId);

    const created = await seeker
      .post("/v1/me/reviews")
      .send({ placementId: "placement-review", rating: 5, comment: "Great place to work." })
      .expect(201);
    expect(created.body.rating).toBe(5);
    expect(created.body.employerId).toBe(employerId);
    expect(created.body.status).toBe("VISIBLE");

    const mine = await seeker.get("/v1/me/reviews").expect(200);
    expect(mine.body.items).toHaveLength(1);
  });

  it("refuses a duplicate review with 409", async () => {
    const seeker = await registerSeeker("seeker-dup@example.com");
    const seekerSession = await seeker.get("/v1/me").expect(200);
    const seekerId = seekerSession.body.user.id;

    const employer = await registerEmployer("employer-dup@example.com");
    const { vacancyId } = await createVerifiedEmployerWithVacancy(employer);
    const job = await prisma.job.findUnique({ where: { id: vacancyId } });
    await makeConfirmedPlacement(
      seekerId,
      job!.id,
      (await employer.get("/v1/employer/me")).body.id,
    );

    await seeker
      .post("/v1/me/reviews")
      .send({
        placementId: "placement-review",
        rating: 4,
        comment: "Good experience here.",
      })
      .expect(201);
    const conflict = await seeker
      .post("/v1/me/reviews")
      .send({
        placementId: "placement-review",
        rating: 3,
        comment: "Again, another review.",
      })
      .expect(409);
    expect(conflict.body.code).toBe("CONFLICT");
  });

  it("refuses a review before the placement is confirmed", async () => {
    const seeker = await registerSeeker("seeker-unconf@example.com");
    const seekerSession = await seeker.get("/v1/me").expect(200);
    const seekerId = seekerSession.body.user.id;

    const employer = await registerEmployer("employer-unconf@example.com");
    const { vacancyId } = await createVerifiedEmployerWithVacancy(employer);
    const job = await prisma.job.findUnique({ where: { id: vacancyId } });

    const application = await prisma.application.create({
      data: { id: "app-unconf", jobId: job!.id, seekerId, status: "OFFER" },
    });
    const offer = await prisma.offer.create({
      data: {
        id: "offer-unconf",
        applicationId: application.id,
        role: "Care Assistant",
        salaryTerms: "NGN 40,000 weekly",
        startDate: new Date(),
        accommodationTermsText: "Room",
        status: "WAITING",
      },
    });
    await prisma.placement.create({
      data: { id: "placement-unconf", offerId: offer.id },
    });

    const res = await seeker
      .post("/v1/me/reviews")
      .send({ placementId: "placement-unconf", rating: 4, comment: "Too early." })
      .expect(409);
    expect(res.body.code).toBe("CONFLICT");
  });

  it("requires authentication", async () => {
    await request(app).get("/v1/me/reviews/reviewable-placements").expect(401);
    await request(app).post("/v1/me/reviews").send({}).expect(401);
  });
});

describe("employer reviews worker", () => {
  it("lists reviewable placements and creates a worker review", async () => {
    const seeker = await registerSeeker("worker-seeker@example.com");
    const seekerSession = await seeker.get("/v1/me").expect(200);
    const seekerId = seekerSession.body.user.id;

    const employer = await registerEmployer("worker-employer@example.com");
    const { vacancyId } = await createVerifiedEmployerWithVacancy(employer);
    const job = await prisma.job.findUnique({ where: { id: vacancyId } });
    const employerSession = await employer.get("/v1/employer/me").expect(200);
    const employerId = employerSession.body.id;

    await makeConfirmedPlacement(seekerId, job!.id, employerId);

    const reviewable = await employer.get("/v1/employer/reviews/reviewable-placements").expect(200);
    expect(reviewable.body.items).toHaveLength(1);
    expect(reviewable.body.items[0].confirmations).toEqual({ employer: true, seeker: true });
    expect(reviewable.body.items[0].seeker.profileId).toBeTruthy();

    const created = await employer
      .post("/v1/employer/reviews")
      .send({
        placementId: "placement-review",
        rating: 4,
        comment: "Reliable worker.",
        performance: "Kept the stock room organised.",
      })
      .expect(201);
    expect(created.body.rating).toBe(4);
    expect(created.body.performance).toBe("Kept the stock room organised.");
    expect(created.body.seekerProfileId).toBeTruthy();

    const mine = await employer.get("/v1/employer/reviews").expect(200);
    expect(mine.body.items).toHaveLength(1);
    expect(mine.body.pageInfo.total).toBe(1);
    const after = await employer.get("/v1/employer/reviews/reviewable-placements").expect(200);
    expect(after.body.items).toHaveLength(0);
  });

  it("rejects a body that names a different employer via placement ownership", async () => {
    const seeker = await registerSeeker("other-seeker@example.com");
    const seekerSession = await seeker.get("/v1/me").expect(200);
    const seekerId = seekerSession.body.user.id;

    const employer = await registerEmployer("other-employer@example.com");
    const { vacancyId } = await createVerifiedEmployerWithVacancy(employer);
    const job = await prisma.job.findUnique({ where: { id: vacancyId } });
    const employerId = (await employer.get("/v1/employer/me")).body.id;
    await makeConfirmedPlacement(seekerId, job!.id, employerId);

    const another = await registerEmployer("other-employer-2@example.com");

    const res = await another
      .post("/v1/employer/reviews")
      .send({
        placementId: "placement-review",
        rating: 1,
        comment: "Not my worker.",
        performance: "Not applicable.",
      })
      .expect(404);
    expect(res.body.code).toBe("NOT_FOUND");
  });

  it("requires employer role", async () => {
    const seeker = await registerSeeker("seeker-no-emp@example.com");
    await seeker.get("/v1/employer/reviews/reviewable-placements").expect(403);
    await seeker.post("/v1/employer/reviews").send({}).expect(403);
  });
});

describe("public employer reviews", () => {
  it("lists visible reviews with average and count, excluding hidden", async () => {
    await ensureCategory();
    const employer = await registerEmployer("public-employer@example.com");
    const employerSession = await employer.get("/v1/me").expect(200);
    const userId = employerSession.body.user.id;
    const employerRow = await prisma.employer.create({
      data: { ownerUserId: userId, name: "Care Co", slug: "care-co" },
    });
    const employerId = employerRow.id;
    const seeker = await registerSeeker("public-seeker@example.com");
    const seekerSession = await seeker.get("/v1/me").expect(200);
    const seekerId = seekerSession.body.user.id;

    // Three confirmed placements with visible reviews (ratings 5, 4, 3)
    for (const rating of [5, 4, 3]) {
      const job = await prisma.job.create({
        data: {
          id: `job-pub-${rating}`,
          employerId,
          slug: `job-pub-${rating}`,
          title: "Care Assistant",
          categoryId: "cat-1",
          jobType: "FULL_TIME",
          location: "Lagos",
          description: "Caring.",
          salaryTerms: "NGN 40,000",
          postedDate: new Date(),
          closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: "LIVE",
        },
      });
      const application = await prisma.application.create({
        data: { id: `app-pub-${rating}`, jobId: job.id, seekerId, status: "PLACEMENT" },
      });
      const offer = await prisma.offer.create({
        data: {
          id: `offer-pub-${rating}`,
          applicationId: application.id,
          role: "Care Assistant",
          salaryTerms: "NGN 40,000 weekly",
          startDate: new Date(),
          accommodationTermsText: "Room",
          status: "ACCEPTED",
        },
      });
      await prisma.placement.create({
        data: {
          id: `placement-pub-${rating}`,
          offerId: offer.id,
          employerConfirmedAt: new Date(),
          seekerConfirmedAt: new Date(),
          confirmedAt: new Date(),
        },
      });
      await prisma.review.create({
        data: {
          id: `pub-review-${rating}`,
          placementId: `placement-pub-${rating}`,
          reviewerId: seekerId,
          employerId,
          authorSide: "SEEKER",
          rating,
          comment: "A review.",
          status: "VISIBLE",
          createdAt: new Date(),
        },
      });
    }
    // One hidden review excluded from the average
    {
      const job = await prisma.job.create({
        data: {
          id: "job-pub-hidden",
          employerId,
          slug: "job-pub-hidden",
          title: "Care Assistant",
          categoryId: "cat-1",
          jobType: "FULL_TIME",
          location: "Lagos",
          description: "Caring.",
          salaryTerms: "NGN 40,000",
          postedDate: new Date(),
          closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          status: "LIVE",
        },
      });
      const application = await prisma.application.create({
        data: { id: "app-pub-hidden", jobId: job.id, seekerId, status: "PLACEMENT" },
      });
      const offer = await prisma.offer.create({
        data: {
          id: "offer-pub-hidden",
          applicationId: application.id,
          role: "Care Assistant",
          salaryTerms: "NGN 40,000 weekly",
          startDate: new Date(),
          accommodationTermsText: "Room",
          status: "ACCEPTED",
        },
      });
      await prisma.placement.create({
        data: {
          id: "placement-pub-hidden",
          offerId: offer.id,
          employerConfirmedAt: new Date(),
          seekerConfirmedAt: new Date(),
          confirmedAt: new Date(),
        },
      });
      await prisma.review.create({
        data: {
          id: "pub-review-hidden",
          placementId: "placement-pub-hidden",
          reviewerId: seekerId,
          employerId,
          authorSide: "SEEKER",
          rating: 1,
          comment: "Hidden.",
          status: "HIDDEN",
          createdAt: new Date(),
        },
      });
    }

    const res = await request(app).get(`/v1/employers/${employerId}/reviews`).expect(200);
    expect(res.body.reviewCount).toBe(3);
    expect(res.body.averageRating).toBe(4);
    expect(res.body.items).toHaveLength(3);
  });
});
