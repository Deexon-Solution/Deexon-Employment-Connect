import request from "supertest";
import { describe, expect, it } from "vitest";

import { app, createApp } from "../src/app.js";
import {
  completeProfile,
  completeVacancy,
  createVerifiedEmployer,
  registerEmployer,
} from "./helpers.js";

describe("development moderation routes", () => {
  it("is not mounted in production builds", async () => {
    const productionApp = createApp({ nodeEnv: "production" });
    const response = await request(productionApp)
      .post("/v1/dev/vacancies/missing/moderation")
      .send({ status: "LIVE" })
      .expect(404);
    expect(response.body.code).toBe("NOT_FOUND");
  });

  it("returns a change request note to the employer", async () => {
    const agent = await createVerifiedEmployer("moderation@example.com");
    const created = await agent.post("/v1/employer/vacancies").send(completeVacancy()).expect(201);
    await agent.post(`/v1/employer/vacancies/${created.body.id}/submit`).expect(200);

    const moderated = await request(app)
      .post(`/v1/dev/vacancies/${created.body.id}/moderation`)
      .send({ status: "CHANGES_REQUESTED", note: "Add salary details." })
      .expect(200);
    expect(moderated.body.moderationStatus).toBe("CHANGES_REQUESTED");

    const fetched = await agent.get(`/v1/employer/vacancies/${created.body.id}`).expect(200);
    expect(fetched.body.moderationNote).toBe("Add salary details.");
  });

  it("validates the decision and 404s for unknown targets", async () => {
    const employer = await registerEmployer("dev-errors@example.com");
    await completeProfile(employer);
    const profile = await employer.get("/v1/employer/me").expect(200);

    const invalid = await request(app)
      .post(`/v1/dev/employers/${profile.body.id as string}/verification`)
      .send({ status: "MAYBE" })
      .expect(422);
    expect(invalid.body.code).toBe("VALIDATION_ERROR");

    const missing = await request(app)
      .post("/v1/dev/employers/missing/verification")
      .send({ status: "VERIFIED" })
      .expect(404);
    expect(missing.body.code).toBe("NOT_FOUND");
  });
});
