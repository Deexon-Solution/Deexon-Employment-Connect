import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { hashPassword } from "../src/lib/password.js";
import { prisma } from "../src/lib/prisma.js";

const PASSWORD = "Password123!";
const DAY_MS = 86_400_000;

/** Creates a verified-email user with one role. */
async function createUser(email: string, role: "ADMIN" | "EMPLOYER") {
  return prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(PASSWORD),
      emailVerifiedAt: new Date(),
      activeRole: role,
      roles: { create: [{ role }] },
    },
  });
}

/** Creates an admin and returns their signed-in agent. */
async function signInAdmin() {
  await createUser("admin@example.com", "ADMIN");
  const admin = request.agent(app);
  await admin.post("/v1/auth/sign-in").send({ email: "admin@example.com", password: PASSWORD });
  return admin;
}

/** Creates a business with its full profile for an employer user. */
async function createBusiness(ownerUserId: string) {
  return prisma.employer.create({
    data: {
      slug: `emp-${ownerUserId.slice(-6)}`,
      ownerUserId,
      name: "Launch Foods Ltd",
      registrationNumber: "RC123456",
      industry: "Food",
      description: "We run three kitchens.",
      address: "12 Marina Road",
      state: "Lagos",
      website: "https://launchfoods.example",
      verificationStatus: "VERIFIED",
    },
  });
}

/** Creates a job in the given status for a business. */
async function createJob(employerId: string, status: "IN_REVIEW" | "LIVE", slug: string) {
  const category = await prisma.category.upsert({
    where: { slug: "cat-launch" },
    update: {},
    create: { id: "cat-launch", name: "Operations", slug: "cat-launch" },
  });
  return prisma.job.create({
    data: {
      employerId,
      slug,
      title: `Job ${slug}`,
      categoryId: category.id,
      jobType: "FULL_TIME",
      location: "Lagos",
      description: "A test job.",
      salaryTerms: "NGN 100,000 monthly",
      postedDate: new Date(),
      closingDate: new Date(Date.now() + 30 * DAY_MS),
      status,
    },
  });
}

describe("admin screens against the API", () => {
  it("lists the review queue by default and live jobs on request", async () => {
    const admin = await signInAdmin();
    const owner = await createUser("owner@example.com", "EMPLOYER");
    const business = await createBusiness(owner.id);
    await createJob(business.id, "IN_REVIEW", "job-waiting");
    await createJob(business.id, "LIVE", "job-live");

    const waiting = await admin.get("/v1/admin/jobs").expect(200);
    expect(waiting.body.items.map((job: { slug: string }) => job.slug)).toEqual(["job-waiting"]);
    const live = await admin.get("/v1/admin/jobs?status=LIVE").expect(200);
    expect(live.body.items.map((job: { slug: string }) => job.slug)).toEqual(["job-live"]);
    await admin.get("/v1/admin/jobs?status=DRAFT").expect(422);
  });

  it("returns the business profile with the employer detail", async () => {
    const admin = await signInAdmin();
    const owner = await createUser("owner@example.com", "EMPLOYER");
    const business = await createBusiness(owner.id);
    const detail = await admin.get(`/v1/admin/employers/${business.id}`).expect(200);
    expect(detail.body.business).toEqual({
      registrationNumber: "RC123456",
      industry: "Food",
      description: "We run three kitchens.",
      address: "12 Marina Road",
      state: "Lagos",
      website: "https://launchfoods.example",
    });
  });

  it("points the dashboard's oldest report at the listing reports when that is older", async () => {
    const admin = await signInAdmin();
    const owner = await createUser("owner@example.com", "EMPLOYER");
    const business = await createBusiness(owner.id);
    const job = await createJob(business.id, "LIVE", "job-reported");
    const report = await prisma.listingReport.create({
      data: { jobId: job.id, reporterUserId: owner.id, reason: "SCAM", status: "OPEN" },
    });
    const dashboard = await admin.get("/v1/admin/dashboard").expect(200);
    expect(dashboard.body.oldestWaiting.reports).toMatchObject({ id: report.id, kind: "listings" });
  });

  it("lists users newest first", async () => {
    const admin = await signInAdmin();
    await createUser("aaa-older@example.com", "EMPLOYER");
    await createUser("zzz-newer@example.com", "EMPLOYER");
    const users = await admin.get("/v1/admin/users").expect(200);
    const emails = users.body.items.map((user: { email: string }) => user.email);
    expect(emails.indexOf("zzz-newer@example.com")).toBeLessThan(
      emails.indexOf("aaa-older@example.com"),
    );
  });
});
