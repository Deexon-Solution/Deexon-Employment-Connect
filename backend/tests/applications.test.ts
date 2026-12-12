import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { hashToken } from "../src/lib/tokens.js";
import type { JobStatus, JobType, Prisma } from "../src/generated/prisma/client.js";
import { randomUUID } from "node:crypto";

const PASSWORD = "Password123!";

let helperCall = 0;

type Agent = ReturnType<typeof request.agent>;

async function registerSeeker(email = "seeker@example.com") {
  const agent = request.agent(app);
  await agent
    .post("/v1/auth/register/seeker")
    .send({ fullName: "Test Seeker", email, password: PASSWORD })
    .expect(201);
  return agent;
}

async function registerEmployer(email = "employer@example.com") {
  const agent = request.agent(app);
  await agent
    .post("/v1/auth/register")
    .send({ role: "employer", businessName: "Acme Care", email, password: PASSWORD })
    .expect(201);
  return agent;
}

async function verifyEmail(agent: Agent, email: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const raw = `verify-${randomUUID()}`;
  await prisma.emailToken.deleteMany({ where: { tokenHash: hashToken(raw) } });
  await prisma.emailToken.create({
    data: {
      userId: user.id,
      type: "VERIFY_EMAIL",
      tokenHash: hashToken(raw),
      expiresAt: new Date(Date.now() + 60_000),
    },
  });
  await agent.post("/v1/auth/email-verification/confirm").send({ token: raw }).expect(200);
}

async function completeEmployer(agent: Agent) {
  await agent
    .put("/v1/employer/me")
    .send({
      businessName: "Acme Care",
      registrationNumber: "RC-1234567",
      industry: "Healthcare",
      description: "Community healthcare support.",
      address: "12 Adeola Odeku Street",
      city: "Lagos",
      state: "Lagos",
      contactName: "Ada Obi",
      contactPhone: "08012345678",
      contactEmail: "hello@acmecare.example",
      website: "https://acmecare.example",
    })
    .expect(200);
  await agent
    .post("/v1/employer/me/documents")
    .send({ name: "CAC certificate.pdf", kind: "CAC_CERTIFICATE", size: 1024 })
    .expect(201);
  await agent.post("/v1/employer/me/verification/submit").expect(200);
  const profile = await agent.get("/v1/employer/me").expect(200);
  await request(app)
    .post(`/v1/dev/employers/${profile.body.id}/verification`)
    .send({ status: "VERIFIED" })
    .expect(200);
}

async function completeSeekerProfile(agent: Agent, email: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { email } });
  const profile = await prisma.seekerProfile.findUniqueOrThrow({ where: { userId: user.id } });
  let skill = await prisma.skill.findFirst({ where: { name: "React" } });
  if (!skill) {
    skill = await prisma.skill.create({ data: { name: "React", slug: "react" } });
  }
  await prisma.seekerProfile.update({
    where: { userId: user.id },
    data: { phone: "08012345678", location: "Lagos" },
  });
  if (skill) {
    await prisma.seekerSkill.create({
      data: { seekerProfileId: profile.id, skillId: skill.id },
    });
  }
  await prisma.document.create({
    data: {
      ownerUserId: user.id,
      name: "CV.pdf",
      type: "CV",
      size: 1024,
      mimeType: "application/pdf",
      storageKey: "seekers/cv.pdf",
      status: "READY",
    },
  });
}

async function createLiveVacancy(agent: Agent) {
  const created = await agent
    .post("/v1/employer/vacancies")
    .send({
      title: "Frontend Developer",
      category: "Technology",
      description: "Build accessible interfaces.",
      location: "Lagos",
      jobType: "Full-time",
      requirements: ["Three years with React"],
      skills: ["React", "TypeScript"],
      salaryTerms: "NGN 500,000 monthly",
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
  await agent.post(`/v1/employer/vacancies/${created.body.id}/submit`).expect(200);
  const moderated = await request(app)
    .post(`/v1/dev/vacancies/${created.body.id}/moderation`)
    .send({ status: "LIVE" })
    .expect(200);
  return moderated.body as { id: string };
}

/** Registers a verified employer with a live vacancy, a verified complete seeker, applies,
 * and moves the application to SHORTLISTED. Returns the employer agent and application id. */
async function shortlistedApplication() {
  helperCall += 1;
  const suffix = helperCall;
  const employer = await registerEmployer(`emp-short-${suffix}@example.com`);
  await verifyEmail(employer, `emp-short-${suffix}@example.com`);
  await completeEmployer(employer);
  const vacancy = await createLiveVacancy(employer);

  const seeker = await registerSeeker(`seeker-short-${suffix}@example.com`);
  await verifyEmail(seeker, `seeker-short-${suffix}@example.com`);
  await completeSeekerProfile(seeker, `seeker-short-${suffix}@example.com`);
  const created = await seeker.post("/v1/applications").send({ vacancyId: vacancy.id }).expect(201);

  await employer
    .patch(`/v1/employer/applications/${created.body.id}/status`)
    .send({ to: "UNDER_REVIEW" })
    .expect(200);
  await employer
    .patch(`/v1/employer/applications/${created.body.id}/status`)
    .send({ to: "SHORTLISTED" })
    .expect(200);

  return { employer, applicationId: created.body.id };
}

describe("applications pipeline", () => {
  it("applies to a live vacancy as a verified, complete seeker", async () => {
    const employer = await registerEmployer("apply-emp@example.com");
    await verifyEmail(employer, "apply-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);

    const seeker = await registerSeeker("apply-seeker@example.com");
    await verifyEmail(seeker, "apply-seeker@example.com");
    await completeSeekerProfile(seeker, "apply-seeker@example.com");

    const response = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id, coverNote: "I am interested." })
      .expect(201);
    expect(response.body.status).toBe("SUBMITTED");
    expect(response.body.vacancy.id).toBe(vacancy.id);
    expect(response.body.statusHistory[0].status).toBe("SUBMITTED");
  });

  it("rejects an unauthenticated application", async () => {
    await request(app).post("/v1/applications").send({ vacancyId: "any" }).expect(401);
  });

  it("rejects an application from an unverified seeker", async () => {
    const employer = await registerEmployer("unverified-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("unverified-seeker@example.com");
    await seeker.post("/v1/applications").send({ vacancyId: vacancy.id }).expect(403);
  });

  it("rejects an application with an incomplete profile", async () => {
    const employer = await registerEmployer("incomplete-emp@example.com");
    await verifyEmail(employer, "incomplete-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("incomplete-seeker@example.com");
    await verifyEmail(seeker, "incomplete-seeker@example.com");
    await seeker.post("/v1/applications").send({ vacancyId: vacancy.id }).expect(422);
  });

  it("rejects applying to a closed vacancy", async () => {
    const employer = await registerEmployer("closed-emp@example.com");
    await verifyEmail(employer, "closed-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    await employer.post(`/v1/employer/vacancies/${vacancy.id}/close`).expect(200);
    const seeker = await registerSeeker("closed-seeker@example.com");
    await verifyEmail(seeker, "closed-seeker@example.com");
    await completeSeekerProfile(seeker, "closed-seeker@example.com");
    await seeker.post("/v1/applications").send({ vacancyId: vacancy.id }).expect(409);
  });

  it("rejects applying to one's own employer vacancy", async () => {
    const seeker = await registerSeeker("own-seeker@example.com");
    await verifyEmail(seeker, "own-seeker@example.com");
    await completeSeekerProfile(seeker, "own-seeker@example.com");
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: "own-seeker@example.com" },
    });
    const employer = await prisma.employer.create({
      data: {
        ownerUserId: user.id,
        slug: "own-employer",
        name: "Own Employer",
        email: user.email,
        verificationStatus: "VERIFIED",
      },
    });
    const category = await prisma.category.create({
      data: { name: "Technology", slug: "technology" },
    });
    const jobData: Prisma.JobUncheckedCreateInput = {
      employerId: employer.id,
      slug: "own-vacancy",
      title: "Own Vacancy",
      categoryId: category.id,
      jobType: "FULL_TIME" as JobType,
      location: "Lagos",
      salaryTerms: "NGN 500,000 monthly",
      description: "Own vacancy.",
      postedDate: new Date(),
      closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "LIVE" as JobStatus,
    };
    const job = await prisma.job.create({ data: jobData });
    await seeker.post("/v1/applications").send({ vacancyId: job.id }).expect(409);
  });

  it("rejects a duplicate application", async () => {
    const employer = await registerEmployer("dup-emp@example.com");
    await verifyEmail(employer, "dup-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("dup-seeker@example.com");
    await verifyEmail(seeker, "dup-seeker@example.com");
    await completeSeekerProfile(seeker, "dup-seeker@example.com");
    await seeker.post("/v1/applications").send({ vacancyId: vacancy.id }).expect(201);
    await seeker.post("/v1/applications").send({ vacancyId: vacancy.id }).expect(409);
  });

  it("lists and returns a seeker's own application", async () => {
    const employer = await registerEmployer("list-emp@example.com");
    await verifyEmail(employer, "list-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("list-seeker@example.com");
    await verifyEmail(seeker, "list-seeker@example.com");
    await completeSeekerProfile(seeker, "list-seeker@example.com");
    const created = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);

    const list = await seeker.get("/v1/me/applications").expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0].id).toBe(created.body.id);

    const detail = await seeker.get(`/v1/me/applications/${created.body.id}`).expect(200);
    expect(detail.body.status).toBe("SUBMITTED");
    expect(detail.body.statusHistory[0].note).toBeUndefined();
  });

  it("withdraws a submitted application", async () => {
    const employer = await registerEmployer("wd-emp@example.com");
    await verifyEmail(employer, "wd-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("wd-seeker@example.com");
    await verifyEmail(seeker, "wd-seeker@example.com");
    await completeSeekerProfile(seeker, "wd-seeker@example.com");
    const created = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);

    await seeker.post(`/v1/me/applications/${created.body.id}/withdraw`).expect(200);
    const detail = await seeker.get(`/v1/me/applications/${created.body.id}`).expect(200);
    expect(detail.body.status).toBe("WITHDRAWN");
  });

  it("rejects withdrawing from a disallowed status", async () => {
    const employer = await registerEmployer("wd2-emp@example.com");
    await verifyEmail(employer, "wd2-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("wd2-seeker@example.com");
    await verifyEmail(seeker, "wd2-seeker@example.com");
    await completeSeekerProfile(seeker, "wd2-seeker@example.com");
    const created = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);
    await employer
      .patch(`/v1/employer/applications/${created.body.id}/status`)
      .send({ to: "REJECTED" })
      .expect(200);
    await seeker.post(`/v1/me/applications/${created.body.id}/withdraw`).expect(409);
  });

  it("keeps employer private notes hidden from the seeker", async () => {
    const employer = await registerEmployer("note-emp@example.com");
    await verifyEmail(employer, "note-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);
    const seeker = await registerSeeker("note-seeker@example.com");
    await verifyEmail(seeker, "note-seeker@example.com");
    await completeSeekerProfile(seeker, "note-seeker@example.com");
    const created = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);

    await employer
      .patch(`/v1/employer/applications/${created.body.id}/status`)
      .send({ to: "REJECTED", note: "private feedback" })
      .expect(200);

    const seekerDetail = await seeker.get(`/v1/me/applications/${created.body.id}`).expect(200);
    expect(seekerDetail.body.statusHistory[0].note).toBeUndefined();
    const employerDetail = await employer
      .get(`/v1/employer/applications/${created.body.id}`)
      .expect(200);
    const rejected = employerDetail.body.application.statusHistory.find(
      (entry: { status: string; note?: string }) => entry.status === "REJECTED",
    );
    expect(rejected?.note).toBe("private feedback");
  });

  it("runs the full journey to placement", async () => {
    const employer = await registerEmployer("journey-emp@example.com");
    await verifyEmail(employer, "journey-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);

    const seeker = await registerSeeker("journey-seeker@example.com");
    await verifyEmail(seeker, "journey-seeker@example.com");
    await completeSeekerProfile(seeker, "journey-seeker@example.com");
    const created = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);
    const applicationId = created.body.id;

    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "UNDER_REVIEW" })
      .expect(200);
    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "SHORTLISTED" })
      .expect(200);

    const interview = await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        mode: "VIDEO",
        notes: "Link will be shared.",
      })
      .expect(200);
    expect(interview.body.status).toBe("SCHEDULED");

    await employer
      .post(`/v1/employer/applications/${applicationId}/interview/complete`)
      .expect(200);

    const offer = await employer
      .post(`/v1/employer/applications/${applicationId}/offer`)
      .send({
        role: "Frontend Developer",
        salaryTerms: "NGN 500,000 monthly",
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        accommodationTerms: "Shared apartment near office.",
      })
      .expect(200);
    expect(offer.body.status).toBe("WAITING");

    const detailBefore = await seeker.get(`/v1/me/applications/${applicationId}`).expect(200);
    expect(detailBefore.body.status).toBe("OFFER");

    await seeker.post(`/v1/me/applications/${applicationId}/offer/accept`).expect(200);
    const accepted = await seeker.get(`/v1/me/applications/${applicationId}`).expect(200);
    expect(accepted.body.status).toBe("PLACEMENT");
    expect(accepted.body.placement?.confirmed).toBe(false);

    await employer.post(`/v1/employer/applications/${applicationId}/placement/confirm`).expect(200);
    const employerOnly = await seeker.get(`/v1/me/applications/${applicationId}`).expect(200);
    expect(employerOnly.body.placement?.confirmed).toBe(false);

    await seeker.post(`/v1/me/applications/${applicationId}/placement/confirm`).expect(200);
    const placed = await seeker.get(`/v1/me/applications/${applicationId}`).expect(200);
    expect(placed.body.status).toBe("PLACEMENT");
    expect(placed.body.placement?.confirmed).toBe(true);

    const listings = await employer.get("/v1/employer/applications/placements").expect(200);
    expect(listings.body.items).toHaveLength(1);
  });

  it("lists applicants scoped to the employer with a stage filter", async () => {
    const other = await registerEmployer("other-emp@example.com");
    await verifyEmail(other, "other-emp@example.com");
    await completeEmployer(other);
    await createLiveVacancy(other);
    const { employer, applicationId } = await shortlistedApplication();

    const list = await employer.get("/v1/employer/applications").expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0].application.id).toBe(applicationId);

    const byStage = await employer.get(`/v1/employer/applications?stage=INTERVIEW`).expect(200);
    expect(byStage.body.items).toHaveLength(0);

    const shortlisted = await employer
      .get("/v1/employer/applications?stage=SHORTLISTED")
      .expect(200);
    expect(shortlisted.body.items).toHaveLength(1);

    const otherList = await other.get("/v1/employer/applications").expect(200);
    expect(otherList.body.items).toHaveLength(0);
  });

  it("moves status to an allowed stage and refuses a disallowed move", async () => {
    const { employer, applicationId } = await shortlistedApplication();

    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "SUBMITTED" })
      .expect(409);

    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "REJECTED", note: "Not a fit for this round." })
      .expect(200);

    const detail = await employer.get(`/v1/employer/applications/${applicationId}`).expect(200);
    expect(detail.body.application.status).toBe("REJECTED");
    expect(
      detail.body.application.statusHistory.find(
        (entry: { status: string; note?: string }) => entry.status === "REJECTED",
      )?.note,
    ).toBe("Not a fit for this round.");
  });

  it("schedules an interview and refuses when not shortlisted", async () => {
    const { employer, applicationId } = await shortlistedApplication();

    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "REJECTED" })
      .expect(200);

    await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        mode: "VIDEO",
        notes: "Link will be shared.",
      })
      .expect(409);

    const fresh = await shortlistedApplication();
    const interview = await fresh.employer
      .put(`/v1/employer/applications/${fresh.applicationId}/interview`)
      .send({
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        mode: "VIDEO",
        notes: "Link will be shared.",
      })
      .expect(200);
    expect(interview.body.status).toBe("SCHEDULED");
  });

  it("completes an interview and refuses when none is scheduled", async () => {
    const { employer, applicationId } = await shortlistedApplication();

    await employer
      .post(`/v1/employer/applications/${applicationId}/interview/complete`)
      .expect(409);

    await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        mode: "VIDEO",
        notes: "Link will be shared.",
      })
      .expect(200);
    await employer
      .post(`/v1/employer/applications/${applicationId}/interview/complete`)
      .expect(200);
  });

  it("makes an offer and refuses when the interview is not completed", async () => {
    const { employer, applicationId } = await shortlistedApplication();

    await employer
      .post(`/v1/employer/applications/${applicationId}/offer`)
      .send({
        role: "Frontend Developer",
        salaryTerms: "NGN 500,000 monthly",
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        accommodationTerms: "Shared apartment near office.",
      })
      .expect(409);

    await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        mode: "VIDEO",
        notes: "Link will be shared.",
      })
      .expect(200);
    await employer
      .post(`/v1/employer/applications/${applicationId}/interview/complete`)
      .expect(200);

    const offer = await employer
      .post(`/v1/employer/applications/${applicationId}/offer`)
      .send({
        role: "Frontend Developer",
        salaryTerms: "NGN 500,000 monthly",
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        accommodationTerms: "Shared apartment near office.",
      })
      .expect(200);
    expect(offer.body.status).toBe("WAITING");

    const listed = await employer.get("/v1/employer/applications/offers").expect(200);
    expect(listed.body.items).toHaveLength(1);
  });

  it("confirms a placement as employer and refuses before the seeker accepts", async () => {
    const employer = await registerEmployer("conf-emp@example.com");
    await verifyEmail(employer, "conf-emp@example.com");
    await completeEmployer(employer);
    const vacancy = await createLiveVacancy(employer);

    const seeker = await registerSeeker("conf-seeker@example.com");
    await verifyEmail(seeker, "conf-seeker@example.com");
    await completeSeekerProfile(seeker, "conf-seeker@example.com");
    const created = await seeker
      .post("/v1/applications")
      .send({ vacancyId: vacancy.id })
      .expect(201);
    const applicationId = created.body.id;

    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "UNDER_REVIEW" })
      .expect(200);
    await employer
      .patch(`/v1/employer/applications/${applicationId}/status`)
      .send({ to: "SHORTLISTED" })
      .expect(200);
    await employer
      .put(`/v1/employer/applications/${applicationId}/interview`)
      .send({
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        time: "10:00",
        mode: "VIDEO",
        notes: "Link will be shared.",
      })
      .expect(200);
    await employer
      .post(`/v1/employer/applications/${applicationId}/interview/complete`)
      .expect(200);
    await employer
      .post(`/v1/employer/applications/${applicationId}/offer`)
      .send({
        role: "Frontend Developer",
        salaryTerms: "NGN 500,000 monthly",
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        accommodationTerms: "Shared apartment near office.",
      })
      .expect(200);

    // No placement exists until the seeker accepts the offer.
    await employer.post(`/v1/employer/applications/${applicationId}/placement/confirm`).expect(404);

    await seeker.post(`/v1/me/applications/${applicationId}/offer/accept`).expect(200);

    await employer.post(`/v1/employer/applications/${applicationId}/placement/confirm`).expect(200);
    const placed = await seeker.get(`/v1/me/applications/${applicationId}`).expect(200);
    // Only the employer has confirmed; the seeker still has to confirm they started.
    expect(placed.body.placement?.confirmed).toBe(false);
  });
});
