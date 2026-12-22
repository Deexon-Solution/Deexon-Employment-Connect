import request from "supertest";

import { app } from "../src/app.js";
import { signUp } from "./sign-up.js";

export const PASSWORD = "Password123!";

export type Agent = ReturnType<typeof request.agent>;

/** Valid business setup body, reused by employer and vacancy tests. */
export const businessProfile = {
  businessName: "Acme Care",
  registrationNumber: "RC-1234567",
  industry: "Healthcare",
  description: "Community healthcare support for growing teams.",
  address: "12 Adeola Odeku Street",
  city: "Lagos",
  state: "Lagos",
  contactName: "Ada Obi",
  contactPhone: "08012345678",
  contactEmail: "hello@acmecare.example",
  website: "https://acmecare.example",
};

/** Complete vacancy body used to publish a job in tests. */
export function completeVacancy(overrides: Record<string, unknown> = {}) {
  return {
    title: "Frontend Developer",
    category: "Technology",
    description: "Build accessible interfaces for our care platform and partner clinics.",
    location: "Lagos",
    jobType: "Full-time",
    requirements: ["Three years with React", "Strong CSS skills"],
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
    ...overrides,
  };
}

/** Registers an employer and returns the signed-in agent. */
export async function registerEmployer(
  email = "employer@example.com",
  businessName = businessProfile.businessName,
): Promise<Agent> {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register", {
    role: "employer",
    businessName,
    email,
    password: PASSWORD,
  });
  return agent;
}

/** Fills every required profile field for the signed-in employer. */
export async function completeProfile(agent: Agent): Promise<void> {
  await agent.put("/v1/employer/me").send(businessProfile).expect(200);
}

/** Adds a metadata verification document accepted by the contract's JSON request. */
export async function addVerificationDocument(agent: Agent): Promise<void> {
  await agent
    .post("/v1/employer/me/documents")
    .send({ name: "CAC certificate.pdf", kind: "CAC_CERTIFICATE", size: 1024 })
    .expect(201);
}

/** Submits verification and approves it through the dev moderation endpoint. */
export async function verifyEmployer(agent: Agent): Promise<string> {
  const profile = await agent.get("/v1/employer/me").expect(200);
  await agent.post("/v1/employer/me/verification/submit").expect(200);
  await request(app)
    .post(`/v1/dev/employers/${profile.body.id}/verification`)
    .send({ status: "VERIFIED" })
    .expect(200);
  return profile.body.id as string;
}

/** Creates, submits and approves a vacancy, returning the public-facing employer vacancy body. */
export async function createLiveVacancy(agent: Agent, overrides: Record<string, unknown> = {}) {
  const created = await agent
    .post("/v1/employer/vacancies")
    .send(completeVacancy(overrides))
    .expect(201);
  await agent.post(`/v1/employer/vacancies/${created.body.id}/submit`).expect(200);
  const moderated = await request(app)
    .post(`/v1/dev/vacancies/${created.body.id}/moderation`)
    .send({ status: "LIVE" })
    .expect(200);
  return moderated.body as Record<string, unknown>;
}

/** Builds a ready-to-use verified employer with the given email. */
export async function createVerifiedEmployer(email = "employer@example.com"): Promise<Agent> {
  const agent = await registerEmployer(email);
  await completeProfile(agent);
  await addVerificationDocument(agent);
  await verifyEmployer(agent);
  return agent;
}
