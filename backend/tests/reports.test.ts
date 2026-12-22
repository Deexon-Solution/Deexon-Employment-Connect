import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { PASSWORD } from "./helpers.js";
import { signUp } from "./sign-up.js";

async function registerSeeker(email = "report-seeker@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Report Seeker",
    email,
    password: PASSWORD,
  });
  return agent;
}

async function makeReview(
  employerId: string,
  reviewerId: string,
  id = "review-reported",
  placementId = `placement-for-${id}`,
) {
  await prisma.employer.create({
    data: {
      id: employerId,
      ownerUserId: reviewerId,
      name: "Report Co",
      slug: `report-${employerId}`,
    },
  });
  const job = await prisma.job.create({
    data: {
      id: `job-for-${id}`,
      employerId,
      slug: `job-for-${id}`,
      title: "Job",
      categoryId: "cat-1",
      jobType: "FULL_TIME",
      location: "Lagos",
      description: "A job.",
      salaryTerms: "NGN 40,000",
      postedDate: new Date(),
      closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "LIVE",
    },
  });
  const application = await prisma.application.create({
    data: { id: `app-for-${id}`, jobId: job.id, seekerId: reviewerId, status: "PLACEMENT" },
  });
  const offer = await prisma.offer.create({
    data: {
      id: `offer-for-${id}`,
      applicationId: application.id,
      role: "Job",
      salaryTerms: "NGN 40,000",
      startDate: new Date(),
      accommodationTermsText: "Room",
      status: "ACCEPTED",
    },
  });
  await prisma.placement.create({
    data: {
      id: placementId,
      offerId: offer.id,
      employerConfirmedAt: new Date(),
      seekerConfirmedAt: new Date(),
      confirmedAt: new Date(),
    },
  });
  return prisma.review.create({
    data: {
      id,
      placementId,
      reviewerId,
      employerId,
      authorSide: "SEEKER",
      rating: 4,
      comment: "A review to report.",
      status: "VISIBLE",
      createdAt: new Date(),
    },
  });
}

async function makeListing(ownerUserId: string, id = "job-reported") {
  const employer = await prisma.employer.create({
    data: { id: `emp-${id}`, ownerUserId, name: "Listed Co", slug: `listed-${id}` },
  });
  return prisma.job.create({
    data: {
      id,
      employerId: employer.id,
      slug: `job-${id}`,
      title: "Listed Job",
      categoryId: "cat-1",
      jobType: "FULL_TIME",
      location: "Lagos",
      description: "A listing.",
      salaryTerms: "NGN 40,000",
      postedDate: new Date(),
      closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "LIVE",
    },
  });
}

async function ensureCategory() {
  await prisma.category.create({ data: { id: "cat-1", name: "Healthcare", slug: "healthcare" } });
}

describe("report a review", () => {
  it("creates an OPEN report and returns it", async () => {
    await ensureCategory();
    const seeker = await registerSeeker();
    const session = await seeker.get("/v1/me").expect(200);
    const userId = session.body.user.id;
    await makeReview("emp-report", userId);

    const created = await seeker
      .post("/v1/reviews/review-reported/reports")
      .send({ reason: "offensive_or_abusive", details: "It was rude." })
      .expect(201);
    expect(created.body.status).toBe("OPEN");
    expect(created.body.id).toBeDefined();

    const stored = await prisma.reviewReport.findUnique({ where: { id: created.body.id } });
    expect(stored).not.toBeNull();
    expect(stored!.status).toBe("OPEN");
    expect(stored!.reporterUserId).toBe(userId);
  });

  it("returns the existing report when reporting the same review twice", async () => {
    await ensureCategory();
    const seeker = await registerSeeker();
    const session = await seeker.get("/v1/me").expect(200);
    const userId = session.body.user.id;
    await makeReview("emp-report-2", userId, "review-reported-2");

    const first = await seeker
      .post("/v1/reviews/review-reported-2/reports")
      .send({ reason: "spam_or_scam" })
      .expect(201);
    const second = await seeker
      .post("/v1/reviews/review-reported-2/reports")
      .send({ reason: "fake_or_misleading", details: "Different reason." })
      .expect(201);
    expect(second.body.id).toBe(first.body.id);
    expect(second.body.status).toBe("OPEN");
  });

  it("returns 404 for a nonexistent review", async () => {
    await ensureCategory();
    const seeker = await registerSeeker();
    await seeker.post("/v1/reviews/does-not-exist/reports").send({ reason: "other" }).expect(404);
  });

  it("returns 422 for an invalid reason", async () => {
    await ensureCategory();
    const seeker = await registerSeeker();
    await makeReview(
      "emp-report-3",
      (await seeker.get("/v1/me")).body.user.id,
      "review-reported-3",
    );
    await seeker
      .post("/v1/reviews/review-reported-3/reports")
      .send({ reason: "not-a-reason" })
      .expect(422);
  });

  it("requires authentication", async () => {
    await request(app).post("/v1/reviews/any/reports").send({ reason: "other" }).expect(401);
  });
});

describe("report a listing", () => {
  it("creates an OPEN report and dedupes repeat reports", async () => {
    await ensureCategory();
    const seeker = await registerSeeker();
    const session = await seeker.get("/v1/me").expect(200);
    const userId = session.body.user.id;
    await makeListing(userId);

    const first = await seeker
      .post("/v1/vacancies/job-reported/reports")
      .send({ reason: "fake_or_misleading", details: "Not real." })
      .expect(201);
    expect(first.body.status).toBe("OPEN");

    const second = await seeker
      .post("/v1/vacancies/job-reported/reports")
      .send({ reason: "spam_or_scam" })
      .expect(201);
    expect(second.body.id).toBe(first.body.id);

    const count = await prisma.listingReport.count({ where: { jobId: "job-reported" } });
    expect(count).toBe(1);
  });

  it("returns 404 for a nonexistent listing", async () => {
    await ensureCategory();
    const seeker = await registerSeeker();
    await seeker.post("/v1/vacancies/no-such-job/reports").send({ reason: "other" }).expect(404);
  });

  it("requires authentication", async () => {
    await request(app).post("/v1/vacancies/any/reports").send({ reason: "other" }).expect(401);
  });
});
