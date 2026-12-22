import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import {
  PASSWORD,
  createLiveVacancy,
  createVerifiedEmployer,
  registerEmployer,
} from "./helpers.js";
import { signUp } from "./sign-up.js";

async function registerSeeker(email = "viewer@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Test Viewer",
    email,
    password: PASSWORD,
  });
  return agent;
}

describe("public vacancy search", () => {
  it("lists live vacancies with employer summaries and no account fields for guests", async () => {
    const employer = await createVerifiedEmployer("public@example.com");
    await createLiveVacancy(employer, { title: "Frontend Developer" });

    const response = await request(app).get("/v1/vacancies").expect(200);
    expect(response.body.items).toHaveLength(1);
    const vacancy = response.body.items[0];
    expect(vacancy).toMatchObject({
      title: "Frontend Developer",
      jobType: "Full-time",
      status: "OPEN",
      employer: { name: "Acme Care", verificationStatus: "VERIFIED" },
    });
    expect(vacancy.employer.phone).toBeUndefined();
    expect("saved" in vacancy).toBe(false);
    expect("applied" in vacancy).toBe(false);
    expect("ownVacancy" in vacancy).toBe(false);
  });

  it("filters by search, job type, skills and accommodation", async () => {
    const employer = await createVerifiedEmployer("filters@example.com");
    await createLiveVacancy(employer, { title: "Frontend Developer" });
    await createLiveVacancy(employer, {
      title: "Night Auditor",
      jobType: "Contract",
      skills: ["Accounting"],
      accommodation: {
        provided: true,
        sharing: "private",
        cost: "deducted",
        deductionAmount: 20000,
        distance: "walking",
        meals: true,
        utilities: true,
        transport: false,
      },
    });

    const search = await request(app).get("/v1/vacancies?search=Frontend").expect(200);
    expect(search.body.items).toHaveLength(1);
    expect(search.body.items[0].title).toBe("Frontend Developer");

    const byType = await request(app).get("/v1/vacancies?jobType=Contract").expect(200);
    expect(byType.body.items).toHaveLength(1);
    expect(byType.body.items[0].title).toBe("Night Auditor");

    const bySkill = await request(app).get("/v1/vacancies?skills=Accounting").expect(200);
    expect(bySkill.body.items[0].title).toBe("Night Auditor");

    const byRoom = await request(app)
      .get("/v1/vacancies?accommodationProvided=true&accommodationSharing=private")
      .expect(200);
    expect(byRoom.body.items).toHaveLength(1);
    expect(byRoom.body.items[0].title).toBe("Night Auditor");
  });

  it("paginates with an opaque cursor", async () => {
    const employer = await createVerifiedEmployer("pages@example.com");
    await createLiveVacancy(employer, { title: "First role" });
    await createLiveVacancy(employer, { title: "Second role" });

    const first = await request(app).get("/v1/vacancies?limit=1").expect(200);
    expect(first.body.items).toHaveLength(1);
    expect(first.body.pageInfo).toMatchObject({ hasMore: true, total: 2 });
    expect(typeof first.body.pageInfo.nextCursor).toBe("string");

    const second = await request(app)
      .get(`/v1/vacancies?limit=1&cursor=${first.body.pageInfo.nextCursor}`)
      .expect(200);
    expect(second.body.items).toHaveLength(1);
    expect(second.body.items[0].id).not.toBe(first.body.items[0].id);
  });

  it("returns a vacancy by slug with account flags for signed-in seekers", async () => {
    const employer = await createVerifiedEmployer("slug@example.com");
    const live = await createLiveVacancy(employer);
    const seeker = await registerSeeker("flags@example.com");

    const detail = await seeker.get(`/v1/vacancies/${live.slug as string}`).expect(200);
    expect(detail.body).toMatchObject({
      id: live.id,
      saved: false,
      applied: false,
      ownVacancy: false,
      employer: { name: "Acme Care" },
    });
  });

  it("hides expired vacancies from lists and details", async () => {
    const employer = await createVerifiedEmployer("expired@example.com");
    const live = await createLiveVacancy(employer);
    await prisma.job.update({
      where: { id: live.id as string },
      data: { closingDate: new Date(Date.now() - 60_000) },
    });

    const list = await request(app).get("/v1/vacancies").expect(200);
    expect(list.body.items).toHaveLength(0);

    const detail = await request(app)
      .get(`/v1/vacancies/${live.id as string}`)
      .expect(404);
    expect(detail.body.code).toBe("NOT_FOUND");
  });

  it("serves categories, skills and public employer profiles", async () => {
    const employer = await createVerifiedEmployer("lookups@example.com");
    const live = await createLiveVacancy(employer);

    const categories = await request(app).get("/v1/categories").expect(200);
    expect(categories.body.items[0]).toMatchObject({ name: "Technology" });

    const skills = await request(app).get("/v1/skills?q=Re&limit=5").expect(200);
    expect(skills.body.items).toContain("React");

    const profile = await request(app)
      .get(`/v1/employers/${live.employerId as string}`)
      .expect(200);
    expect(profile.body).toMatchObject({ name: "Acme Care", verificationStatus: "VERIFIED" });

    const missing = await request(app).get("/v1/employers/missing").expect(404);
    expect(missing.body.code).toBe("NOT_FOUND");
  });

  it("rejects unknown vacancy lookups and non-employer vacancy access", async () => {
    await registerEmployer("scope@example.com");
    const seeker = await registerSeeker("scope-seeker@example.com");

    const missing = await request(app).get("/v1/vacancies/does-not-exist").expect(404);
    expect(missing.body.code).toBe("NOT_FOUND");

    const denied = await seeker.get("/v1/employer/vacancies").expect(403);
    expect(denied.body.code).toBe("ROLE_NOT_ALLOWED");
  });
});
