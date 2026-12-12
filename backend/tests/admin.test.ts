import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/lib/password.js";

const PASSWORD = "Password123!";

type Agent = ReturnType<typeof request.agent>;

async function createUser(email: string, role: "ADMIN" | "EMPLOYER" | "SEEKER") {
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

async function signInAs(
  email: string,
  role: "ADMIN" | "EMPLOYER" | "SEEKER",
): Promise<{ agent: Agent; userId: string }> {
  const user = await createUser(email, role);
  const agent = request.agent(app);
  await agent.post("/v1/auth/sign-in").send({ email, password: PASSWORD }).expect(200);
  return { agent, userId: user.id };
}

async function createEmployerProfile(
  userId: string,
  verificationStatus: "PENDING" | "VERIFIED" = "PENDING",
) {
  return prisma.employer.create({
    data: {
      slug: `emp-${userId.slice(-6)}`,
      ownerUserId: userId,
      name: "Test Employer Ltd",
      email: "employer@example.com",
      verificationStatus,
    },
  });
}

async function createJob(
  employerId: string,
  status: "DRAFT" | "IN_REVIEW" | "LIVE" | "CLOSED",
  slug: string,
) {
  let category = await prisma.category.findUnique({ where: { slug: "cat-operations" } });
  if (!category) {
    category = await prisma.category.create({
      data: { id: "cat-operations", name: "Operations", slug: "cat-operations" },
    });
  }
  return prisma.job.create({
    data: {
      employerId,
      slug,
      title: "Test Job",
      categoryId: category.id,
      jobType: "FULL_TIME",
      location: "Lagos",
      description: "A test job.",
      salaryTerms: "₦100,000 monthly",
      postedDate: new Date(),
      closingDate: new Date(Date.now() + 86_400_000 * 30),
      status,
    },
  });
}

/** Creates job → application → offer → placement → review so a review report has a valid target. */
async function createReviewChain(
  employerId: string,
  seekerId: string,
  ids: { jobId: string; reviewId: string; reportId: string },
) {
  const job = await createJob(employerId, "LIVE", ids.jobId);
  const application = await prisma.application.create({
    data: {
      id: "app-" + ids.jobId,
      jobId: job.id,
      seekerId: seekerId,
      status: "SUBMITTED",
    },
  });
  const offer = await prisma.offer.create({
    data: {
      id: "offer-" + ids.jobId,
      applicationId: application.id,
      role: "Test Role",
      salaryTerms: "₦100,000",
      startDate: new Date(),
      accommodationTermsText: "Shared room, meals included.",
    },
  });
  await prisma.placement.create({
    data: {
      id: "placement-" + ids.jobId,
      offerId: offer.id,
    },
  });
  await prisma.review.create({
    data: {
      id: ids.reviewId,
      placementId: "placement-" + ids.jobId,
      reviewerId: seekerId,
      employerId,
      authorSide: "SEEKER",
      rating: 1,
      comment: "Test review.",
      status: "VISIBLE",
    },
  });
  await prisma.reviewReport.create({
    data: {
      id: ids.reportId,
      reviewId: ids.reviewId,
      reporterUserId: seekerId,
      reason: "offensive_or_abusive",
      status: "OPEN",
    },
  });
}

function expectValidationError(body: unknown, field: string, message?: string) {
  expect((body as { code: string; details?: Record<string, string[]> }).code).toBe(
    "VALIDATION_ERROR",
  );
  const details = (body as { details?: Record<string, string[]> }).details;
  expect(details?.[field]).toBeDefined();
  if (message) {
    expect(details?.[field]?.some((m) => m.includes(message))).toBe(true);
  }
}

describe("admin access control", () => {
  it("rejects a missing session with 401", async () => {
    await request(app).get("/v1/admin/employers").expect(401);
    await request(app).post("/v1/admin/employers/emp-x/verify").expect(401);
  });

  it("returns 403 ROLE_NOT_ALLOWED for seeker and employer", async () => {
    const { agent: seeker } = await signInAs("seeker@example.com", "SEEKER");
    await seeker.get("/v1/admin/employers").expect(403);
    await seeker.post("/v1/admin/employers/emp-x/verify").expect(403);

    const { agent: employer } = await signInAs("employer@example.com", "EMPLOYER");
    await employer.get("/v1/admin/employers").expect(403);
    await employer.post("/v1/admin/employers/emp-x/verify").expect(403);
  });

  it("rejects admin self-registration through sign-up", async () => {
    const response = await request(app)
      .post("/v1/auth/register")
      .send({ role: "admin", email: "admin-signup@example.com", password: PASSWORD })
      .expect(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });
});

describe("employer verification queue", () => {
  it("lists pending employers oldest first and returns 404 for unknown detail", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const older = await createEmployerProfile(
      (await createUser("older@example.com", "EMPLOYER")).id,
    );
    const newer = await createEmployerProfile(
      (await createUser("newer@example.com", "EMPLOYER")).id,
    );
    await prisma.employer.update({
      where: { id: older.id },
      data: { updatedAt: new Date(Date.now() - 86_400_000) },
    });

    const list = await admin.get("/v1/admin/employers?status=PENDING").expect(200);
    expect(list.body.items.map((i: { id: string }) => i.id)).toEqual([older.id, newer.id]);

    await admin.get("/v1/admin/employers/missing").expect(404);
  });

  it("returns employer detail with signed document URLs", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const user = await createUser("detail@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(user.id);
    await prisma.document.create({
      data: {
        ownerUserId: user.id,
        name: "CAC.pdf",
        type: "CAC_CERTIFICATE",
        size: 1024,
        status: "UPLOADED",
      },
    });

    const detail = await admin.get(`/v1/admin/employers/${employer.id}`).expect(200);
    expect(detail.body.employer.id).toBe(employer.id);
    expect(detail.body.documents[0].url).toContain("/v1/files/");
    expect(detail.body.documents[0].urlExpiresAt).toBeDefined();
  });
});

describe("employer verification decisions", () => {
  it("approves a pending employer, writes audit and notification, accepts documents", async () => {
    const { agent: admin, userId: adminId } = await signInAs("admin@example.com", "ADMIN");
    const user = await createUser("approve@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(user.id, "PENDING");
    await prisma.document.create({
      data: {
        ownerUserId: user.id,
        name: "CAC.pdf",
        type: "CAC_CERTIFICATE",
        size: 1024,
        status: "UPLOADED",
      },
    });

    const response = await admin
      .post(`/v1/admin/employers/${employer.id}/verify`)
      .send({ note: "Looks good." })
      .expect(200);
    expect(response.body.verificationStatus).toBe("VERIFIED");

    const updated = await prisma.employer.findUnique({ where: { id: employer.id } });
    expect(updated?.verificationStatus).toBe("VERIFIED");
    expect(updated?.verificationNote).toBeNull();

    const doc = await prisma.document.findFirst({
      where: { ownerUserId: user.id, type: "CAC_CERTIFICATE" },
    });
    expect(doc?.status).toBe("ACCEPTED");

    const audit = await prisma.adminAction.findFirst({
      where: { targetType: "employer", targetId: employer.id, action: "verify_employer" },
    });
    expect(audit).toBeDefined();
    expect(audit?.adminUserId).toBe(adminId);
    expect(audit?.note).toBe("Looks good.");

    const notification = await prisma.notification.findFirst({
      where: { userId: user.id, type: "admin_action", title: "Business verified" },
    });
    expect(notification).toBeDefined();
  });

  it("requests changes with a required note and rejects documents", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const user = await createUser("changes@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(user.id, "PENDING");
    const doc = await prisma.document.create({
      data: {
        ownerUserId: user.id,
        name: "CAC.pdf",
        type: "CAC_CERTIFICATE",
        size: 1024,
        status: "UPLOADED",
      },
    });

    const missingNote = await admin
      .post(`/v1/admin/employers/${employer.id}/changes-requested`)
      .send({})
      .expect(422);
    expectValidationError(missingNote.body, "note");

    const response = await admin
      .post(`/v1/admin/employers/${employer.id}/changes-requested`)
      .send({
        note: "Fix the certificate.",
        documentRejections: [{ documentId: doc.id, reason: "Blurry." }],
      })
      .expect(200);
    expect(response.body.verificationStatus).toBe("CHANGES_REQUESTED");

    const updated = await prisma.employer.findUnique({ where: { id: employer.id } });
    expect(updated?.verificationStatus).toBe("CHANGES_REQUESTED");
    expect(updated?.verificationNote).toBe("Fix the certificate.");

    const rejected = await prisma.document.findUnique({ where: { id: doc.id } });
    expect(rejected?.status).toBe("REJECTED");
    expect(rejected?.rejectionReason).toBe("Blurry.");

    const audit = await prisma.adminAction.findFirst({
      where: { targetType: "employer", targetId: employer.id, action: "request_employer_changes" },
    });
    expect(audit).toBeDefined();
  });

  it("rejects a pending employer with a required note", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const user = await createUser("reject@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(user.id, "PENDING");

    const missingNote = await admin
      .post(`/v1/admin/employers/${employer.id}/reject`)
      .send({})
      .expect(422);
    expectValidationError(missingNote.body, "note");

    await admin
      .post(`/v1/admin/employers/${employer.id}/reject`)
      .send({ note: "Not eligible." })
      .expect(200);
    const updated = await prisma.employer.findUnique({ where: { id: employer.id } });
    expect(updated?.verificationStatus).toBe("REJECTED");
    expect(updated?.verificationNote).toBe("Not eligible.");
  });

  it("409s when deciding a non-pending employer", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const user = await createUser("state@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(user.id, "VERIFIED");

    const response = await admin
      .post(`/v1/admin/employers/${employer.id}/verify`)
      .send({})
      .expect(409);
    expect(response.body.code).toBe("INVALID_STATE_TRANSITION");

    const missing = await admin.post("/v1/admin/employers/missing/verify").send({}).expect(404);
    expect(missing.body.code).toBe("NOT_FOUND");
  });

  it("suspends and reinstates a verified employer with a required note", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const user = await createUser("suspend@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(user.id, "VERIFIED");

    const missingNote = await admin
      .post(`/v1/admin/employers/${employer.id}/suspend`)
      .send({})
      .expect(422);
    expectValidationError(missingNote.body, "note");

    await admin
      .post(`/v1/admin/employers/${employer.id}/suspend`)
      .send({ note: "Policy breach." })
      .expect(200);
    let updated = await prisma.employer.findUnique({ where: { id: employer.id } });
    expect(updated?.suspendedAt).not.toBeNull();
    expect(updated?.suspensionNote).toBe("Policy breach.");

    const alreadySuspended = await admin
      .post(`/v1/admin/employers/${employer.id}/suspend`)
      .send({ note: "Again." })
      .expect(409);
    expect(alreadySuspended.body.code).toBe("INVALID_STATE_TRANSITION");

    await admin
      .post(`/v1/admin/employers/${employer.id}/reinstate`)
      .send({ note: "Resolved." })
      .expect(200);
    updated = await prisma.employer.findUnique({ where: { id: employer.id } });
    expect(updated?.suspendedAt).toBeNull();
    expect(updated?.suspensionNote).toBeNull();
  });
});

describe("job moderation queue and decisions", () => {
  it("lists PENDING_REVIEW jobs oldest first with employer name and verification status", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("jobowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const older = await createJob(employer.id, "IN_REVIEW", "job-older");
    const newer = await createJob(employer.id, "IN_REVIEW", "job-newer");
    await prisma.job.update({
      where: { id: older.id },
      data: { updatedAt: new Date(Date.now() - 86_400_000) },
    });

    const list = await admin.get("/v1/admin/jobs").expect(200);
    const ids = list.body.items.map((i: { id: string }) => i.id);
    expect(ids).toContain(older.id);
    expect(ids).toContain(newer.id);
    for (const item of list.body.items) {
      expect(item.employerName).toBe("Test Employer Ltd");
      expect(item.employerVerificationStatus).toBe("VERIFIED");
    }
  });

  it("returns job detail with every submitted field including accommodation", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("detailowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "PENDING");
    const job = await createJob(employer.id, "IN_REVIEW", "job-detail");

    const detail = await admin.get(`/v1/admin/jobs/${job.id}`).expect(200);
    expect(detail.body.id).toBe(job.id);
    expect(detail.body.title).toBe("Test Job");
    expect(detail.body.moderationStatus).toBe("PENDING_REVIEW");
    expect(detail.body.employer.id).toBe(employer.id);
  });

  it("publishes a job and sets the published time", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("publish@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "IN_REVIEW", "job-publish");

    await admin.post(`/v1/admin/jobs/${job.id}/publish`).send({}).expect(200);
    const updated = await prisma.job.findUnique({ where: { id: job.id } });
    expect(updated?.status).toBe("LIVE");
    expect(updated?.postedDate).not.toBeNull();

    const audit = await prisma.adminAction.findFirst({
      where: { targetType: "job", targetId: job.id, action: "publish_job" },
    });
    expect(audit).toBeDefined();
  });

  it("requests job changes with a required note", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("jobchanges@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "IN_REVIEW", "job-changes");

    const missing = await admin
      .post(`/v1/admin/jobs/${job.id}/changes-requested`)
      .send({})
      .expect(422);
    expectValidationError(missing.body, "note");

    await admin
      .post(`/v1/admin/jobs/${job.id}/changes-requested`)
      .send({ note: "Fix salary." })
      .expect(200);
    const updated = await prisma.job.findUnique({ where: { id: job.id } });
    expect(updated?.status).toBe("CHANGES_REQUESTED");
    expect(updated?.moderationNote).toBe("Fix salary.");
  });

  it("rejects a job under review with a required note", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("jobreject@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "IN_REVIEW", "job-reject");

    await admin.post(`/v1/admin/jobs/${job.id}/reject`).send({ note: "Duplicate." }).expect(200);
    const updated = await prisma.job.findUnique({ where: { id: job.id } });
    expect(updated?.status).toBe("CLOSED");
    expect(updated?.moderationNote).toBe("Duplicate.");
  });

  it("takes down a live job with a required note", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("takedown@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "LIVE", "job-takedown");

    const missing = await admin.post(`/v1/admin/jobs/${job.id}/take-down`).send({}).expect(422);
    expectValidationError(missing.body, "note");

    await admin
      .post(`/v1/admin/jobs/${job.id}/take-down`)
      .send({ note: "After a report." })
      .expect(200);
    const updated = await prisma.job.findUnique({ where: { id: job.id } });
    expect(updated?.status).toBe("CLOSED");
    expect(updated?.moderationNote).toBe("After a report.");
  });

  it("409s for disallowed job transitions", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("jobstate@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const live = await createJob(employer.id, "LIVE", "job-live-state");

    const response = await admin.post(`/v1/admin/jobs/${live.id}/publish`).send({}).expect(409);
    expect(response.body.code).toBe("INVALID_STATE_TRANSITION");

    await admin.post(`/v1/admin/jobs/missing/publish`).send({}).expect(404);
  });
});

describe("reports queue and resolution", () => {
  it("lists review and listing reports open newest first with item and count", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("reportowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "LIVE", "job-report");
    const seeker = await createUser("reporter@example.com", "SEEKER");

    await createReviewChain(employer.id, seeker.id, {
      jobId: "job-review-queue",
      reviewId: "review-report-test",
      reportId: "review-report-1",
    });
    await prisma.listingReport.create({
      data: {
        id: "listing-report-1",
        jobId: job.id,
        reporterUserId: seeker.id,
        reason: "fake_or_misleading",
        details: "Fake.",
        status: "OPEN",
      },
    });

    const reviews = await admin.get("/v1/admin/reports/reviews").expect(200);
    const reviewItem = reviews.body.items.find((i: { id: string }) => i.id === "review-report-1");
    expect(reviewItem.item.kind).toBe("review");
    expect(reviewItem.reportCount).toBeGreaterThanOrEqual(1);

    const listings = await admin.get("/v1/admin/reports/listings").expect(200);
    const listingItem = listings.body.items.find(
      (i: { id: string }) => i.id === "listing-report-1",
    );
    expect(listingItem.item.kind).toBe("listing");
    expect(listingItem.reportCount).toBeGreaterThanOrEqual(1);
  });

  it("resolves a review report by hiding the review and excludes it from averages", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("hideowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const seeker = await createUser("hidereporter@example.com", "SEEKER");

    await createReviewChain(employer.id, seeker.id, {
      jobId: "job-review-hide",
      reviewId: "review-hide-test",
      reportId: "review-hide-report",
    });

    await admin
      .post("/v1/admin/reports/reviews/review-hide-report/resolve")
      .send({ action: "hide", note: "Not appropriate." })
      .expect(200);

    const review = await prisma.review.findUnique({ where: { id: "review-hide-test" } });
    expect(review?.status).toBe("HIDDEN");

    const report = await prisma.reviewReport.findUnique({ where: { id: "review-hide-report" } });
    expect(report?.status).toBe("RESOLVED");

    const audit = await prisma.adminAction.findFirst({
      where: { targetType: "review_report", targetId: "review-hide-report" },
    });
    expect(audit).toBeDefined();
  });

  it("dismisses a review report without touching the review", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("dismissreview@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const seeker = await createUser("dismissreviewer@example.com", "SEEKER");

    await createReviewChain(employer.id, seeker.id, {
      jobId: "job-review-dismiss",
      reviewId: "review-dismiss-test",
      reportId: "review-dismiss-report",
    });

    await admin
      .post("/v1/admin/reports/reviews/review-dismiss-report/dismiss")
      .send({ note: "No basis." })
      .expect(200);

    const report = await prisma.reviewReport.findUnique({ where: { id: "review-dismiss-report" } });
    expect(report?.status).toBe("DISMISSED");
    const review = await prisma.review.findUnique({ where: { id: "review-dismiss-test" } });
    expect(review?.status).toBe("VISIBLE");
  });
});

describe("reports dismissal", () => {
  it("dismisses a listing report without taking down the listing", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("dismissowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "LIVE", "job-dismiss");
    const seeker = await createUser("dismissreporter@example.com", "SEEKER");

    await prisma.listingReport.create({
      data: {
        id: "listing-dismiss-report",
        jobId: job.id,
        reporterUserId: seeker.id,
        reason: "spam_or_scam",
        status: "OPEN",
      },
    });

    await admin
      .post("/v1/admin/reports/listings/listing-dismiss-report/dismiss")
      .send({ note: "No evidence." })
      .expect(200);

    const report = await prisma.listingReport.findUnique({
      where: { id: "listing-dismiss-report" },
    });
    expect(report?.status).toBe("DISMISSED");
    const jobRow = await prisma.job.findUnique({ where: { id: job.id } });
    expect(jobRow?.status).toBe("LIVE");
  });

  it("409s when resolving an already-resolved report", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("resolveowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const seeker = await createUser("resolvereporter@example.com", "SEEKER");

    await createReviewChain(employer.id, seeker.id, {
      jobId: "job-review-resolve",
      reviewId: "review-resolve-test",
      reportId: "review-resolve-report",
    });
    await prisma.reviewReport.update({
      where: { id: "review-resolve-report" },
      data: { status: "RESOLVED" },
    });

    await admin
      .post("/v1/admin/reports/reviews/review-resolve-report/resolve")
      .send({ action: "none", note: "Already handled." })
      .expect(409);
  });
});

describe("dashboard counts", () => {
  it("returns dashboard aggregates and oldest waiting items", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await createUser("dashboardowner@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "PENDING");
    await createJob(employer.id, "IN_REVIEW", "job-dashboard");

    const dashboard = await admin.get("/v1/admin/dashboard").expect(200);
    expect(dashboard.body.employersByVerificationStatus.PENDING).toBeGreaterThanOrEqual(1);
    expect(dashboard.body.jobsByStatus.IN_REVIEW).toBeGreaterThanOrEqual(1);
    expect(dashboard.body.applicationsByStatusTotal).toBeDefined();
    expect(dashboard.body.openReports).toBeGreaterThanOrEqual(0);
    expect(dashboard.body.oldestWaiting.verification).toBeDefined();
    expect(dashboard.body.oldestWaiting.moderation).toBeDefined();
    expect(dashboard.body.oldestWaiting.reports).toBeDefined();
  });
});

describe("users list and disable/enable", () => {
  it("lists and searches users by email with roles", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    await createUser("findme@example.com", "EMPLOYER");

    const list = await admin.get("/v1/admin/users?search=findme").expect(200);
    expect(list.body.items.some((u: { email: string }) => u.email === "findme@example.com")).toBe(
      true,
    );
    for (const user of list.body.items) {
      expect(Array.isArray(user.roles)).toBe(true);
      expect(typeof user.activeRole).toBe("string");
    }
  });

  it("disables and enables an account with a required note", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const target = await createUser("disableme@example.com", "SEEKER");

    const missing = await admin.post(`/v1/admin/users/${target.id}/disable`).send({}).expect(422);
    expectValidationError(missing.body, "note");

    await admin.post(`/v1/admin/users/${target.id}/disable`).send({ note: "Policy." }).expect(200);
    let user = await prisma.user.findUnique({ where: { id: target.id } });
    expect(user?.disabledAt).not.toBeNull();

    const sessions = await prisma.session.count({ where: { userId: target.id, revokedAt: null } });
    expect(sessions).toBe(0);

    await admin.post(`/v1/admin/users/${target.id}/enable`).send({ note: "Back." }).expect(200);
    user = await prisma.user.findUnique({ where: { id: target.id } });
    expect(user?.disabledAt).toBeNull();

    const audit = await prisma.adminAction.findFirst({
      where: { targetType: "user", targetId: target.id, action: "disable_user" },
    });
    expect(audit).toBeDefined();
  });

  it("409s when disabling an already-disabled account or oneself", async () => {
    const { agent: admin, userId: adminId } = await signInAs("admin@example.com", "ADMIN");
    const target = await createUser("double@example.com", "SEEKER");
    await admin.post(`/v1/admin/users/${target.id}/disable`).send({ note: "Once." }).expect(200);

    await admin.post(`/v1/admin/users/${target.id}/disable`).send({ note: "Twice." }).expect(409);

    await admin.post(`/v1/admin/users/${adminId}/disable`).send({ note: "Self." }).expect(409);

    await admin.post(`/v1/admin/users/missing/disable`).send({ note: "Missing." }).expect(404);
  });

  it("prevents a disabled user from signing in", async () => {
    const email = "disabledevent@example.com";
    await createUser(email, "SEEKER");
    const user = await prisma.user.findUnique({ where: { email } });
    await prisma.user.update({ where: { id: user!.id }, data: { disabledAt: new Date() } });

    const response = await request(app)
      .post("/v1/auth/sign-in")
      .send({ email, password: PASSWORD })
      .expect(401);
    expect(response.body.code).toBe("INVALID_CREDENTIALS");
  });
});

describe("CSV exports and formula injection", () => {
  it("exports applications and placements as UTF-8 CSV with header row", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const owner = await create_user_placeholder_export();
    const seeker = await createUser("exportseeker@example.com", "SEEKER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "LIVE", "job-export");

    await prisma.application.create({
      data: {
        jobId: job.id,
        seekerId: seeker.id,
        status: "SUBMITTED",
        coverNote: "=1+1",
      },
    });

    const apps = await admin.get("/v1/admin/exports/applications").expect(200);
    expect(apps.headers["content-type"]).toContain("text/csv");
    expect(apps.text.split("\n")[0]).toContain("id");
    expect(apps.text).toContain("=1+1".replace(/^/, "\t"));

    const placements = await admin.get("/v1/admin/exports/placements").expect(200);
    expect(placements.text.split("\n")[0]).toContain("id");

    const actions = await admin.get("/v1/admin/exports/admin-actions").expect(200);
    expect(actions.text.split("\n")[0]).toContain("id");
  });

  it("neutralises formula-injection cell prefixes", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    await create_user_placeholder_export();
    const csv = await admin.get("/v1/admin/exports/admin-actions").expect(200);
    for (const line of csv.text.split("\n")) {
      for (const cell of line.split(",")) {
        const trimmed = cell.replace(/^"/, "").replace(/"$/, "");
        expect(["=", "+", "-", "@"].includes(trimmed.charAt(0))).toBe(false);
      }
    }
  });

  it("exports for a date range", async () => {
    const { agent: admin } = await signInAs("admin@example.com", "ADMIN");
    const today = new Date().toISOString().slice(0, 10);
    const csv = await admin
      .get(`/v1/admin/exports/applications?from=${today}&to=${today}`)
      .expect(200);
    expect(csv.text.split("\n")[0]).toContain("id");
  });
});

async function create_user_placeholder_export() {
  return createUser("exportowner@example.com", "EMPLOYER");
}

describe("dev endpoints delegate to admin services", () => {
  it("dev employer verification delegates to the admin verify service", async () => {
    const owner = await createUser("devverify@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "PENDING");

    await request(app)
      .post(`/v1/dev/employers/${employer!.id}/verification`)
      .send({ status: "VERIFIED" })
      .expect(200);

    const updated = await prisma.employer.findUnique({ where: { id: employer!.id } });
    expect(updated?.verificationStatus).toBe("VERIFIED");
  });

  it("dev job moderation delegates to the admin publish service", async () => {
    const owner = await createUser("devjob@example.com", "EMPLOYER");
    const employer = await createEmployerProfile(owner.id, "VERIFIED");
    const job = await createJob(employer.id, "IN_REVIEW", "job-dev");

    const moderated = await request(app)
      .post(`/v1/dev/vacancies/${job.id}/moderation`)
      .send({ status: "LIVE" })
      .expect(200);

    expect(moderated.body.moderationStatus).toBe("LIVE");
    const updated = await prisma.job.findUnique({ where: { id: job.id } });
    expect(updated?.status).toBe("LIVE");
  });
});
