import request from "supertest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { hashToken } from "../src/lib/tokens.js";
import { randomUUID } from "node:crypto";
import { signUp } from "./sign-up.js";

/** Shared steps for tests that walk an application through the hiring pipeline. */
export const PASSWORD = "Password123!";

let helperCall = 0;

export type Agent = ReturnType<typeof request.agent>;

/** Registers a seeker and returns their signed-in agent. */
export async function registerSeeker(email = "seeker@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Test Seeker",
    email,
    password: PASSWORD,
  });
  return agent;
}

/** Registers an employer and returns their signed-in agent. */
export async function registerEmployer(email = "employer@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register", {
    role: "employer",
    businessName: "Acme Care",
    email,
    password: PASSWORD,
  });
  return agent;
}

/** Confirms the user's email with a fresh token. */
export async function verifyEmail(agent: Agent, email: string) {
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

/** Fills the business profile, adds a document and verifies the business. */
export async function completeEmployer(agent: Agent) {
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

/** Gives the seeker a phone, location, a skill and a CV so they can apply. */
export async function completeSeekerProfile(agent: Agent, email: string) {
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

/** Creates a job with accommodation and moderates it live. */
export async function createLiveVacancy(agent: Agent) {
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
export async function shortlistedApplication() {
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

  return { employer, seeker, applicationId: created.body.id as string };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Returns a Lagos calendar date a number of days from now, as the employer form sends it. */
export function lagosDateIn(days: number): string {
  return new Date(Date.now() + 60 * 60 * 1000 + days * DAY_MS).toISOString().slice(0, 10);
}

/** Schedules, completes and offers on a shortlisted application, the way the screens do. */
export async function offerMade(employer: Agent, applicationId: string) {
  await employer
    .put(`/v1/employer/applications/${applicationId}/interview`)
    .send({ date: lagosDateIn(2), time: "10:00", mode: "PHONE", notes: "" })
    .expect(200);
  await employer.post(`/v1/employer/applications/${applicationId}/interview/complete`).expect(200);
  await employer
    .post(`/v1/employer/applications/${applicationId}/offer`)
    .send({
      role: "Frontend Developer",
      salaryTerms: "NGN 500,000 monthly",
      startDate: lagosDateIn(10),
      accommodationTerms: "Shared apartment near office.",
    })
    .expect(200);
}

/** Walks a new application to a placement both sides confirmed; returns both agents. */
export async function confirmedPlacement() {
  const pipeline = await shortlistedApplication();
  const { employer, seeker, applicationId } = pipeline;
  await offerMade(employer, applicationId);
  await seeker.post(`/v1/me/applications/${applicationId}/offer/accept`).expect(200);
  await employer.post(`/v1/employer/applications/${applicationId}/placement/confirm`).expect(200);
  await seeker.post(`/v1/me/applications/${applicationId}/placement/confirm`).expect(200);
  return pipeline;
}
