import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app.js";
import { PASSWORD } from "./helpers.js";
import { signUp } from "./sign-up.js";

const pdf = Buffer.from("%PDF-1.4\n% test cv\n");

async function registerSeeker(email = "profile@example.com") {
  const agent = request.agent(app);
  await signUp(agent, "/v1/auth/register/seeker", {
    fullName: "Profile Seeker",
    email,
    password: PASSWORD,
  });
  return agent;
}

const completeProfile = {
  phone: "+2348012345678",
  location: "Lagos",
  experience: "Two years building accessible web interfaces.",
  education: "B.Sc. Computer Science",
  needsAccommodation: true,
  availableFrom: "2027-01-15",
  skills: ["React", "TypeScript"],
  preferredCategories: ["Technology"],
};

describe("seeker profile", () => {
  it("returns a default profile and increments the version on update", async () => {
    const agent = await registerSeeker("default@example.com");
    const initial = await agent.get("/v1/me/seeker-profile").expect(200);
    expect(initial.body).toMatchObject({
      fullName: "Profile Seeker",
      version: 0,
      documents: [],
      skills: [],
    });

    const updated = await agent
      .patch("/v1/me/seeker-profile")
      .send({ ...completeProfile, version: initial.body.version })
      .expect(200);
    expect(updated.body).toMatchObject({ version: 1, location: "Lagos" });
    expect(updated.body.skills).toEqual(["React", "TypeScript"]);
  });

  it("rejects a stale version with the current profile in details", async () => {
    const agent = await registerSeeker("stale@example.com");
    const initial = await agent.get("/v1/me/seeker-profile").expect(200);
    await agent
      .patch("/v1/me/seeker-profile")
      .send({ location: "Abuja", version: initial.body.version })
      .expect(200);

    const conflict = await agent
      .patch("/v1/me/seeker-profile")
      .send({ location: "Lagos", version: initial.body.version })
      .expect(409);
    expect(conflict.body.code).toBe("CONFLICT");
    expect(conflict.body.details.profile).toMatchObject({ location: "Abuja", version: 1 });
  });

  it("reports completeness gaps and reaches 100 percent with a ready CV", async () => {
    const agent = await registerSeeker("complete@example.com");
    await agent.patch("/v1/me/seeker-profile").send(completeProfile).expect(200);
    const partial = await agent.get("/v1/me/seeker-profile/completeness").expect(200);
    expect(partial.body.percent).toBe(89);
    expect(partial.body.missing.map((item: { key: string }) => item.key)).toEqual(["cv"]);

    await agent
      .post("/v1/me/documents")
      .field("name", "cv.pdf")
      .field("kind", "CV")
      .attach("file", pdf, { filename: "cv.pdf", contentType: "application/pdf" })
      .expect(201);
    const complete = await agent.get("/v1/me/seeker-profile/completeness").expect(200);
    expect(complete.body).toEqual({ percent: 100, missing: [] });
  });
});

describe("seeker documents and skills", () => {
  it("lists, links and deletes uploaded documents", async () => {
    const agent = await registerSeeker("documents@example.com");
    const uploaded = await agent
      .post("/v1/me/documents")
      .field("name", "certificate.pdf")
      .field("kind", "CERTIFICATE")
      .attach("file", pdf, { filename: "certificate.pdf", contentType: "application/pdf" })
      .expect(201);

    const list = await agent.get("/v1/me/documents").expect(200);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0]).toMatchObject({ id: uploaded.body.id, type: "CERTIFICATE" });

    const link = await agent.get(`/v1/me/documents/${uploaded.body.id}/url`).expect(200);
    expect(link.body.url).toContain("/v1/files/");
    await agent.delete(`/v1/me/documents/${uploaded.body.id}`).expect(204);
  });

  it("returns the full taxonomy and caps skill search at 20", async () => {
    const full = await request(app).get("/v1/skills").expect(200);
    expect(Array.isArray(full.body.items)).toBe(true);

    const search = await request(app).get("/v1/skills?q=react&limit=10").expect(200);
    expect(search.body.items.length).toBeLessThanOrEqual(10);

    const tooMany = await request(app).get("/v1/skills?q=react&limit=21").expect(422);
    expect(tooMany.body.code).toBe("VALIDATION_ERROR");
  });
});
